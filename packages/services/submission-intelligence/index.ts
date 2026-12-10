import { db, eq, and, desc, isNull, sql } from "@repo/database";
import {
  formSubmissionTable,
  formsTable,
  formFieldTable,
  formSubmissionInsightsTable,
  formInsightsDigestTable,
} from "@repo/database/schema";
import { aiService } from "@repo/ai";
import { logger } from "@repo/logger";
import { AIUsageService } from "../ai-usage";
import { randomUUID } from "crypto";

const aiUsageService = new AIUsageService();

export class SubmissionIntelligenceService {
  async analyzeSubmission(params: { submissionId: string; userId: string }) {
    const { submissionId, userId } = params;

    const cached = await this.getInsightForSubmission({ submissionId, userId });
    if (cached) return { insight: cached, cached: true };

    // 2. Fetch submission and verify ownership in one query
    const submissionData = await db.select({
        submission: formSubmissionTable,
        form: formsTable
      })
      .from(formSubmissionTable)
      .innerJoin(formsTable, eq(formsTable.id, formSubmissionTable.formId))
      .where(and(
        eq(formSubmissionTable.id, submissionId),
        eq(formsTable.createdBy, userId)
      ))
      .limit(1);

    if (!submissionData || submissionData.length === 0 || !submissionData[0]) {
      throw new Error("Submission not found or access denied");
    }

    const { submission, form } = submissionData[0];

    // 3. Fetch fields and check quota concurrently
    const [fields, quota] = await Promise.all([
      db.select().from(formFieldTable).where(eq(formFieldTable.formId, form.id)),
      aiUsageService.checkQuota({ userId, actionType: "ANALYZE_SUBMISSION" })
    ]);

    if (!quota.allowed) {
      throw new Error("AI analysis monthly limit reached. Please upgrade your plan.");
    }

    const fieldMap = new Map(fields.map((f) => [f.id, f]));

    // 6. Format submission values
    const rawValues = (submission.values as Array<{ formFieldId: string; value: string }>) || [];
    const formattedAnswers = rawValues
      .map((item) => {
        const field = fieldMap.get(item.formFieldId);
        if (!field || field.type === "PASSWORD") return null;
        return {
          label: field.label,
          value: item.value,
          type: field.type as string,
        };
      })
      .filter(Boolean) as Array<{ label: string; value: string; type: string }>;

    const requestId = randomUUID();
    const startTime = Date.now();

    const bucket = "single-ai-analysis:" + submissionId;
    const lease = await db.execute<{expires_at: string}>(sql`
      insert into request_windows(bucket,hits,expires_at) values (${bucket},1,now()+interval '10 minutes')
      on conflict(bucket) do update set expires_at=excluded.expires_at
      where request_windows.expires_at <= now()
      returning expires_at::text
    `);
    const claim = lease.rows[0];
    if (!claim) throw new Error("Submission analysis is already running");
    try {
      const saved = await this.getInsightForSubmission({submissionId,userId});
      if (saved) return {insight:saved,cached:true};
      await aiUsageService.reserve(userId, "ANALYZE_SUBMISSION");
      const result = await aiService.analyzeSubmissions({
        formTitle: form.title,
        submissions: [
          {
            index: 0,
            answers: formattedAnswers,
          },
        ],
        requestId,
      });

      const analysis = result.results[0];
      if (!analysis) {
        throw new Error("No analysis returned from AI service");
      }

      // 7. Insert insight into database
      const inserted = await db
        .insert(formSubmissionInsightsTable)
        .values({
          submissionId,
          formId: form.id,
          sentiment: analysis.sentiment,
          sentimentScore: analysis.sentimentScore ? analysis.sentimentScore.toFixed(2) : "0.50",
          summary: analysis.summary,
          keyTags: analysis.keyTags || [],
          leadScore: analysis.leadScore ?? 50,
          isSpam: analysis.isSpam ?? false,
          spamReason: analysis.spamReason ?? null,
        })
        .returning();

      // 8. Record AI usage
      await aiUsageService.recordUsage({
        userId,
        formId: form.id,
        actionType: "ANALYZE_SUBMISSION",
        provider: result.response.provider,
        model: result.response.model,
        inputTokens: result.response.usage.inputTokens,
        outputTokens: result.response.usage.outputTokens,
        totalTokens: result.response.usage.totalTokens,
        estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
        latencyMs: result.response.latencyMs || Date.now() - startTime,
        fallbackUsed: result.fallbackUsed,
        status: "SUCCESS",
      });

      return { insight: inserted[0], cached: false };
    } catch (err) {
      logger.error("Analyze submission failed", { submissionId });
      throw err;
    } finally {
      try {
        await db.execute(sql`delete from request_windows where bucket=${bucket} and expires_at=${claim.expires_at}::timestamptz`);
      } catch {
        logger.warn("Submission analysis lease will expire automatically");
      }
    }
  }

  async batchAnalyze(params: { formId: string; userId: string; _verifiedForm?: typeof formsTable.$inferSelect; through?: Date }) {
    const { formId, userId, _verifiedForm, through } = params;

    // 1. Run all prerequisite queries concurrently
    const [forms, unanalyzed, quota, fields] = await Promise.all([
      _verifiedForm ? Promise.resolve([_verifiedForm]) : db.select().from(formsTable).where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId))),
      db.select({
          id: formSubmissionTable.id,
          values: formSubmissionTable.values,
        })
        .from(formSubmissionTable)
        .leftJoin(formSubmissionInsightsTable, eq(formSubmissionTable.id, formSubmissionInsightsTable.submissionId))
        .where(and(eq(formSubmissionTable.formId, formId), isNull(formSubmissionInsightsTable.id), through ? sql`${formSubmissionTable.createdAt} <= ${through.toISOString()}::timestamptz at time zone 'UTC'` : undefined))
        .limit(10),
      aiUsageService.checkQuota({ userId, actionType: "ANALYZE_SUBMISSION" }),
      db.select().from(formFieldTable).where(eq(formFieldTable.formId, formId))
    ]);

    if (!forms || forms.length === 0 || !forms[0]) {
      throw new Error("Form not found or access denied");
    }
    const form = forms[0];

    if (!unanalyzed || unanalyzed.length === 0) {
      return { analyzed: 0 };
    }

    if (!quota.allowed) {
      throw new Error("AI analysis monthly limit reached. Please upgrade your plan.");
    }

    const fieldMap = new Map(fields.map((f) => [f.id, f]));

    const BATCH_SIZE = Math.min(10, quota.remaining);
    let totalAnalyzed = 0;

    for (let i = 0; i < BATCH_SIZE && i < unanalyzed.length; i += BATCH_SIZE) {
      const batchRows = unanalyzed.slice(i, i + BATCH_SIZE);
      const batchPayload = batchRows.map((sub, idx) => {
        const rawValues = (sub.values as Array<{ formFieldId: string; value: string }>) || [];
        const answers = rawValues
          .map((item) => {
            const field = fieldMap.get(item.formFieldId);
            if (!field || field.type === "PASSWORD") return null;
            return {
              label: field.label,
              value: item.value,
              type: field.type as string,
            };
          })
          .filter(Boolean) as Array<{ label: string; value: string; type: string }>;

        return {
          index: idx,
          answers,
        };
      });

      const requestId = randomUUID();
      const startTime = Date.now();

      try {
        await aiUsageService.reserve(userId, "ANALYZE_SUBMISSION", batchRows.length);
      const result = await aiService.analyzeSubmissions({
          formTitle: form.title,
          submissions: batchPayload,
          requestId,
        });

        const rowsToInsert = result.results
          .map((analysis: any, idx: number) => {
            const matchingSub = batchRows[analysis.submissionIndex ?? idx] || batchRows[idx];
            if (!matchingSub) return null;
            return {
              submissionId: matchingSub.id,
              formId,
              sentiment: analysis.sentiment,
              sentimentScore: analysis.sentimentScore ? analysis.sentimentScore.toFixed(2) : "0.50",
              summary: analysis.summary,
              keyTags: analysis.keyTags || [],
              leadScore: analysis.leadScore ?? 50,
              isSpam: analysis.isSpam ?? false,
              spamReason: analysis.spamReason ?? null,
            };
          })
          .filter((r: any): r is {
            submissionId: string;
            formId: string;
            sentiment: string;
            sentimentScore: string;
            summary: string;
            keyTags: string[];
            leadScore: number;
            isSpam: boolean;
            spamReason: string | null;
          } => Boolean(r));

        if (!rowsToInsert.length) throw new Error("AI returned no usable analyses");
        if (rowsToInsert.length > 0) {
          await db.insert(formSubmissionInsightsTable).values(rowsToInsert);
          totalAnalyzed += rowsToInsert.length;
        }

        await aiUsageService.recordUsage({
          userId,
          formId,
          actionType: "ANALYZE_SUBMISSION",
          provider: result.response.provider,
          model: result.response.model,
          inputTokens: result.response.usage.inputTokens,
          outputTokens: result.response.usage.outputTokens,
          totalTokens: result.response.usage.totalTokens,
          estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
          latencyMs: result.response.latencyMs || Date.now() - startTime,
          fallbackUsed: result.fallbackUsed,
          status: "SUCCESS",
        });
      } catch (err) {
        logger.error("Batch analysis failed", {formId});
        throw err;
      }
    }

    return { analyzed: totalAnalyzed };
  }

  async getFormDigest(params: { formId: string; userId: string }) {
    const { formId, userId } = params;

    // 1. Verify form ownership
    const forms = await db
      .select()
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)));

    if (!forms || forms.length === 0 || !forms[0]) {
      throw new Error("Form not found or access denied");
    }
    const [digest] = await db.select().from(formInsightsDigestTable).where(eq(formInsightsDigestTable.formId, formId));
    return { digest: digest ?? null, cached: Boolean(digest) };
  }

  async generateFormDigest(params: { formId: string; userId: string; _verifiedForm?: typeof formsTable.$inferSelect }) {
    const { formId, userId, _verifiedForm } = params;

    const form = _verifiedForm ?? await (async () => {
      const rows = await db
        .select()
        .from(formsTable)
        .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)));
      if (!rows[0]) throw new Error("Form not found or access denied");
      return rows[0];
    })();

    // 3. Fetch all insights for this form
    const insights = await db
      .select()
      .from(formSubmissionInsightsTable)
      .where(eq(formSubmissionInsightsTable.formId, formId)).orderBy(desc(formSubmissionInsightsTable.id)).limit(50);

    if (!insights || insights.length === 0) {
      throw new Error("No submissions available to generate insights digest");
    }

    const [counts] = await db.select({
      total: sql<number>`count(*)::int`,
      positive: sql<number>`count(*) filter (where sentiment = 'POSITIVE')::int`,
      negative: sql<number>`count(*) filter (where sentiment = 'NEGATIVE')::int`,
    }).from(formSubmissionInsightsTable).where(eq(formSubmissionInsightsTable.formId,formId));
    const {total = 0,positive = 0,negative = 0} = counts ?? {};
    if (!total) throw new Error("No submissions available to generate insights digest");
    const neutral = total - positive - negative;
    const summaryPayload = insights.slice(0, 50).map((i) => ({
      sentiment: i.sentiment,
      summary: i.summary,
      keyTags: (i.keyTags as string[]) || [],
      leadScore: i.leadScore ?? 50,
    }));

    const requestId = randomUUID();
    const startTime = Date.now();

    try {
      await aiUsageService.reserve(userId, "ANALYZE_SUBMISSION");
      const result = await aiService.generateDigest({
        formTitle: form.title,
        totalSubmissions: total,
        sentimentBreakdown: { positive, neutral, negative },
        submissionSummaries: summaryPayload,
        requestId,
      });

      const { digest } = result;

      // 5. Delete existing digest and insert fresh
      await db.delete(formInsightsDigestTable).where(eq(formInsightsDigestTable.formId, formId));

      const inserted = await db
        .insert(formInsightsDigestTable)
        .values({
          formId,
          totalAnalyzed: total,
          overallSentiment: digest.overallSentiment,
          positivePercent: ((positive / total) * 100).toFixed(2),
          neutralPercent: ((neutral / total) * 100).toFixed(2),
          negativePercent: ((negative / total) * 100).toFixed(2),
          executiveSummary: digest.executiveSummary,
          keyThemes: digest.keyThemes || [],
          topRequests: digest.topRequests || [],
          painPoints: digest.painPoints || [],
          recommendedActions: digest.recommendedActions || [],
        })
        .returning();

      // 6. Record usage
      await aiUsageService.recordUsage({
        userId,
        formId,
        actionType: "GENERATE_DIGEST",
        provider: result.response.provider,
        model: result.response.model,
        inputTokens: result.response.usage.inputTokens,
        outputTokens: result.response.usage.outputTokens,
        totalTokens: result.response.usage.totalTokens,
        estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
        latencyMs: result.response.latencyMs || Date.now() - startTime,
        fallbackUsed: result.fallbackUsed,
        status: "SUCCESS",
      });

      return { digest: inserted[0], cached: false };
    } catch (err) {
      logger.error("Failed to generate form digest", { formId });
      throw err;
    }
  }

  async querySubmissions(params: { formId: string; question: string; userId: string }) {
    const { formId, question, userId } = params;

    // 1. Verify ownership
    const forms = await db
      .select()
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)));

    if (!forms || forms.length === 0 || !forms[0]) {
      throw new Error("Form not found or access denied");
    }
    const form = forms[0];

    // 2. Fetch form fields
    const fields = await db
      .select()
      .from(formFieldTable)
      .where(eq(formFieldTable.formId, formId));
    const fieldMap = new Map(fields.map((f) => [f.id, f]));

    // 3. Fetch up to 50 recent submissions with their insights
    const rows = await db
      .select({
        submission: formSubmissionTable,
        insight: formSubmissionInsightsTable,
      })
      .from(formSubmissionTable)
      .leftJoin(
        formSubmissionInsightsTable,
        eq(formSubmissionTable.id, formSubmissionInsightsTable.submissionId)
      )
      .where(eq(formSubmissionTable.formId, formId))
      .orderBy(desc(formSubmissionTable.createdAt))
      .limit(50);

    const formattedSubmissions = rows.map(({ submission, insight }) => {
      const rawValues = (submission.values as Array<{ formFieldId: string; value: string }>) || [];
      const answersStr = rawValues
        .map((item) => {
          const field = fieldMap.get(item.formFieldId);
          if (!field || field.type === "PASSWORD") return null;
          return `${field.label}: ${item.value}`;
        })
        .filter(Boolean)
        .join("; ");

      return {
        id: submission.id,
        sentiment: insight?.sentiment || "NEUTRAL",
        summary: insight?.summary || "No summary available",
        keyAnswers: answersStr,
      };
    });

    const requestId = randomUUID();
    const startTime = Date.now();

    try {
      await aiUsageService.reserve(userId, "ANALYZE_SUBMISSION");
      const result = await aiService.querySubmissions({
        formTitle: form.title,
        submissions: formattedSubmissions,
        question,
        requestId,
      });

      await aiUsageService.recordUsage({
        userId,
        formId,
        actionType: "QUERY_SUBMISSIONS",
        provider: result.response.provider,
        model: result.response.model,
        inputTokens: result.response.usage.inputTokens,
        outputTokens: result.response.usage.outputTokens,
        totalTokens: result.response.usage.totalTokens,
        estimatedCostUsd: result.response.estimatedCost.totalCostUsd,
        latencyMs: result.response.latencyMs || Date.now() - startTime,
        fallbackUsed: result.fallbackUsed,
        status: "SUCCESS",
      });

      return result.answer;
    } catch (err) {
      logger.error("Failed to query submissions", { formId });
      throw err;
    }
  }

  async getInsightForSubmission(params: { submissionId: string; userId: string }) {
    const { submissionId, userId } = params;

    const result = await db
      .select({
        insight: formSubmissionInsightsTable,
      })
      .from(formSubmissionInsightsTable)
      .innerJoin(formsTable, eq(formSubmissionInsightsTable.formId, formsTable.id))
      .where(
        and(
          eq(formSubmissionInsightsTable.submissionId, submissionId),
          eq(formsTable.createdBy, userId)
        )
      );

    if (!result || result.length === 0 || !result[0]) {
      return null;
    }

    return result[0].insight;
  }
}

export default new SubmissionIntelligenceService();
