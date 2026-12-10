import { db, sql } from "@repo/database";
import {
  aiUsageLedgerTable,
  plansTable,
  userPlansTable,
  formSnapshotsTable,
  formsTable,
  formFieldTable,
} from "@repo/database/schema";
import { eq, desc, and, max, inArray, notInArray } from "@repo/database";
import { recordUsageInput, RecordUsageInputType, checkQuotaInput, CheckQuotaInputType } from "./model";
import { logger } from "@repo/logger";

export class AIUsageService {
  /**
   * Records an audit log entry in ai_usage_ledger and updates the user's period usage.
   */
  async recordUsage(payload: RecordUsageInputType) {
    const data = await recordUsageInput.parseAsync(payload);

    try {
      // 1. Insert audit log row
      await db.insert(aiUsageLedgerTable).values({
        userId: data.userId,
        formId: data.formId ?? null,
        actionType: data.actionType,
        provider: data.provider,
        model: data.model,
        inputTokens: data.inputTokens,
        outputTokens: data.outputTokens,
        totalTokens: data.totalTokens,
        estimatedCostUsd: data.estimatedCostUsd.toFixed(6),
        latencyMs: data.latencyMs,
        status: data.status,
        fallbackUsed: data.fallbackUsed,
        meta: data.meta ?? null,
      });

    } catch (err: any) {
      logger.error("Failed to record AI usage ledger entry", {
        error: err?.message,
        userId: data.userId,
      });
      // Do not block client response if logging table write fails
    }
  }

  /**
   * Checks if user has remaining AI quota for the current period.
   */
  async checkQuota(payload: CheckQuotaInputType): Promise<{
    allowed: boolean;
    planId: string;
    limit: number;
    used: number;
    remaining: number;
  }> {
    const {userId, actionType} = checkQuotaInput.parse(payload);
    const plan = await this.getOrCreateUserPlan(userId);
    const [limits] = await db.select().from(plansTable).where(eq(plansTable.id,plan.planId));
    if (!limits) throw new Error("AI plan unavailable");
    const [limit, used] = actionType === "GENERATE_FORM" ? [limits.aiMonthlyGenerations,plan.generationsUsedThisPeriod] :
      actionType === "EDIT_FORM" ? [limits.aiMonthlyEdits,plan.editsUsedThisPeriod] : [limits.aiMonthlyAnalyses,plan.analysesUsedThisPeriod];
    return {allowed:used<limit,planId:plan.planId,limit,used,remaining:Math.max(0,limit-used)};
  }

  async reserve(userId: string, actionType: CheckQuotaInputType["actionType"], units = 1) {
    const quota = await this.checkQuota({userId,actionType});
    const key = actionType === "GENERATE_FORM" ? "generationsUsedThisPeriod" :
      actionType === "EDIT_FORM" ? "editsUsedThisPeriod" : "analysesUsedThisPeriod";
    const column = userPlansTable[key];
    const updated = await db.update(userPlansTable).set({[key]: sql`${column} + ${units}`})
      .where(and(eq(userPlansTable.userId,userId),eq(userPlansTable.planId,quota.planId),sql`${column} + ${units} <= ${quota.limit}`))
      .returning({id:userPlansTable.id});
    if (!updated.length) throw new Error("AI usage limit reached");
  }

  async getOrCreateUserPlan(userId: string) {
    const now = new Date();
    const end = new Date(now);
    end.setUTCMonth(end.getUTCMonth()+1);
    await db.insert(userPlansTable).values({userId,planId:"free",currentPeriodEnd:end}).onConflictDoNothing();
    await db.update(userPlansTable).set({currentPeriodStart:now,currentPeriodEnd:end,generationsUsedThisPeriod:0,editsUsedThisPeriod:0,analysesUsedThisPeriod:0})
      .where(and(eq(userPlansTable.userId,userId),sql`${userPlansTable.currentPeriodEnd} <= ${now.toISOString()}`));
    const [plan] = await db.select().from(userPlansTable).where(eq(userPlansTable.userId,userId));
    if (!plan) throw new Error("AI plan unavailable");
    return plan;
  }
  /**
   * Creates a snapshot of the form and its fields before applying an AI edit.
   */
  async createSnapshot(params: { formId: string; userId: string; triggerAction: string }) {
    const { formId, userId, triggerAction } = params;

    const [formRow, fieldsRows] = await Promise.all([
      db.select().from(formsTable).where(eq(formsTable.id, formId)),
      db.select().from(formFieldTable).where(eq(formFieldTable.formId, formId)),
    ]);

    if (!formRow || formRow.length === 0 || !formRow[0]) {
      throw new Error(`Form not found: ${formId}`);
    }

    const snapshotData = {
      form: formRow[0],
      fields: fieldsRows,
    };

    const inserted = await db
      .insert(formSnapshotsTable)
      .values({
        formId,
        userId,
        snapshotData,
        triggerAction,
      })
      .returning({ id: formSnapshotsTable.id });

    return { snapshotId: inserted[0]?.id };
  }

  /**
   * Restores a form to its most recent pre-AI snapshot.
   */
  async restoreLastSnapshot(params: { formId: string; userId: string }) {
    const { formId, userId } = params;

    await db.transaction(async tx => {
      const [owned] = await tx.select({id: formsTable.id}).from(formsTable)
        .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId))).for("update");
      if (!owned) throw new Error("Form not found");
      const [snapshot] = await tx.select().from(formSnapshotsTable)
        .where(and(eq(formSnapshotsTable.formId, formId), eq(formSnapshotsTable.userId, userId)))
        .orderBy(desc(formSnapshotsTable.createdAt), desc(formSnapshotsTable.id)).limit(1);
      if (!snapshot) throw new Error("No previous snapshot found to undo");
      const data = snapshot.snapshotData as {
        form?: Pick<typeof formsTable.$inferSelect, "title" | "description" | "presentationMode" | "theme" | "visualFlow">;
        fields?: (typeof formFieldTable.$inferSelect)[];
      };
      if (!Array.isArray(data.fields)) throw new Error("Snapshot data is corrupt or incomplete");
      if (data.form) {
        const { title, description, presentationMode, theme, visualFlow } = data.form;
        await tx.update(formsTable).set({ title, description, presentationMode, theme, visualFlow }).where(eq(formsTable.id, formId));
      }
      const restoredIds = data.fields.map(field => field.id);
      if (restoredIds.length) {
        await tx.delete(formFieldTable).where(and(eq(formFieldTable.formId, formId), notInArray(formFieldTable.id, restoredIds)));
        // Move existing rows below all current and restored positions before applying the snapshot.
        await tx.execute(sql`
          with positions as (
            select id, row_number() over (order by id) as ordinal, min(index) over () as lowest
            from form_fields where form_id = ${formId}
          )
          update form_fields f set index = least(positions.lowest, ${Math.min(...data.fields.map(field => Number(field.index)))}::numeric) - ordinal
          from positions where f.id = positions.id
        `);
        for (const field of data.fields) {
          const {id, label, labelKey, type, description, placeholder, options, isRequired, index,
            visibilityRules, visibilityLogicOperator, logicRules} = field;
          const values = {label, labelKey, type, description, placeholder, options, isRequired, index,
            visibilityRules, visibilityLogicOperator, logicRules};
          await tx.insert(formFieldTable).values({id, formId, ...values})
            .onConflictDoUpdate({target: formFieldTable.id, set: values, setWhere: eq(formFieldTable.formId, formId)});
        }
        await tx.execute(sql`
          update upload_intents u set field_id = f.id from form_fields f
          where u.form_id = ${formId} and u.field_id is null
            and f.form_id = u.form_id and f.id = u.original_field_id and f.type = 'FILE_UPLOAD'
        `);
      } else {
        await tx.delete(formFieldTable).where(eq(formFieldTable.formId, formId));
      }

      // 3. Remove the used snapshot
      await tx.delete(formSnapshotsTable).where(eq(formSnapshotsTable.id, snapshot.id));
    });

    return { success: true };
  }

  /**
   * Retrieves an owned form and its fields formatted for AI prompt evaluation.
   */
  async getFormForAI(params: { formId: string; userId: string }) {
    const { formId, userId } = params;

    const [formRow, fields] = await Promise.all([
      db
        .select()
        .from(formsTable)
        .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId))),
      db
        .select()
        .from(formFieldTable)
        .where(eq(formFieldTable.formId, formId)),
    ]);

    if (!formRow || formRow.length === 0 || !formRow[0]) {
      throw new Error(`Form not found or access denied`);
    }

    return {
      form: formRow[0],
      fields,
    };
  }

  /**
   * Applies an AI validated diff with an automatic pre-mutation snapshot.
   */
  async applyFormDiff(params: { formId: string; userId: string; diff: any }) {
    const { formId, userId, diff } = params;

    // 1. Verify ownership (outside transaction — read-only)
    const forms = await db
      .select()
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)));

    if (!forms || forms.length === 0 || !forms[0]) {
      throw new Error("Form not found or access denied");
    }

    // Wrap snapshot creation + all mutations in a single transaction
    const snapshot = await db.transaction(async (tx) => {
      // 2. Snapshot (inline createSnapshot logic so it runs in tx)
      const [formRow, fieldsRows] = await Promise.all([
        tx.select().from(formsTable).where(and(eq(formsTable.id, formId),eq(formsTable.createdBy,userId))).for("update"),
        tx.select().from(formFieldTable).where(eq(formFieldTable.formId, formId)),
      ]);
      if (!formRow[0]) throw new Error("Form unavailable");
      const snapshotInsert = await tx
        .insert(formSnapshotsTable)
        .values({
          formId,
          userId,
          snapshotData: { form: formRow[0], fields: fieldsRows },
          triggerAction: "BEFORE_AI_EDIT",
        })
        .returning({ id: formSnapshotsTable.id });

      // 3. Apply form metadata updates
      const formUpdates: Record<string, any> = {};
      if (diff.titleUpdate) formUpdates.title = diff.titleUpdate;
      if (diff.descriptionUpdate !== undefined) formUpdates.description = diff.descriptionUpdate;
      if (diff.presentationModeUpdate) formUpdates.presentationMode = diff.presentationModeUpdate;

      if (Object.keys(formUpdates).length > 0) {
        await tx.update(formsTable).set(formUpdates).where(eq(formsTable.id, formId));
      }

      // 4. Fetch current fields for resolving visibility rules triggers
      const currentFields = await tx
        .select({
          id: formFieldTable.id,
          labelKey: formFieldTable.labelKey,
          label: formFieldTable.label,
        })
        .from(formFieldTable)
        .where(eq(formFieldTable.formId, formId));

      // 5. Remove deleted fields (batch)
      if (diff.removedFieldKeys && diff.removedFieldKeys.length > 0) {
        await tx
          .delete(formFieldTable)
          .where(and(eq(formFieldTable.formId, formId), inArray(formFieldTable.labelKey, diff.removedFieldKeys)));
      }

      // 6. Update modified fields
      if (diff.modifiedFields && diff.modifiedFields.length > 0) {
        for (const mod of diff.modifiedFields) {
          if (!mod.key) continue;
          const updates: Record<string, any> = {};
          if (mod.label) updates.label = mod.label;
          if (mod.type) updates.type = mod.type;
          if (mod.description !== undefined) updates.description = mod.description;
          if (mod.placeholder !== undefined) updates.placeholder = mod.placeholder;
          if (mod.options !== undefined) updates.options = mod.options;
          if (mod.isRequired !== undefined) updates.isRequired = mod.isRequired;
          if (mod.visibilityRules !== undefined) {
            if (!mod.visibilityRules || mod.visibilityRules.length === 0) {
              updates.visibilityRules = null;
            } else {
              updates.visibilityRules = mod.visibilityRules.map((rule: any) => {
                const targetRef = (rule.sourceFieldId || rule.sourceFieldKey || "").toString().trim().toLowerCase();
                const matched = currentFields.find(
                  (f) =>
                    f.id.toLowerCase() === targetRef ||
                    f.labelKey.toLowerCase() === targetRef ||
                    f.label.toLowerCase() === targetRef
                );
                return {
                  id: rule.id || undefined,
                  sourceFieldId: matched ? matched.id : (rule.sourceFieldId || rule.sourceFieldKey),
                  operator: rule.operator || "EQUALS",
                  value: rule.value !== undefined ? String(rule.value) : "",
                };
              });
            }
          }
          if (mod.visibilityLogicOperator !== undefined) {
            updates.visibilityLogicOperator = mod.visibilityLogicOperator || "AND";
          }

          if (Object.keys(updates).length > 0) {
            await tx
              .update(formFieldTable)
              .set(updates)
              .where(and(eq(formFieldTable.formId, formId), eq(formFieldTable.labelKey, mod.key)));
          }
        }
      }

      // 7. Insert newly added fields (batch insert)
      if (diff.addedFields && diff.addedFields.length > 0) {
        const maxIndexRes = await tx
          .select({ maxIndex: max(formFieldTable.index) })
          .from(formFieldTable)
          .where(eq(formFieldTable.formId, formId));

        let currentMaxIndex = maxIndexRes[0]?.maxIndex ? parseFloat(maxIndexRes[0].maxIndex) : 0;
        
        const rowsToInsert = [];

        for (let i = 0; i < diff.addedFields.length; i++) {
          const added = diff.addedFields[i];
          currentMaxIndex += 1;
          const fieldIndex = currentMaxIndex.toFixed(2);

          const baseKey = added.label
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "");
          const labelKey = `${baseKey}_${Math.random().toString(36).substring(2, 6)}`;

          let fieldVisibilityRules = null;
          if (added.visibilityRules && added.visibilityRules.length > 0) {
            fieldVisibilityRules = added.visibilityRules.map((rule: any) => {
              const targetRef = (rule.sourceFieldId || rule.sourceFieldKey || "").toString().trim().toLowerCase();
              const matched = currentFields.find(
                (f) =>
                  f.id.toLowerCase() === targetRef ||
                  f.labelKey.toLowerCase() === targetRef ||
                  f.label.toLowerCase() === targetRef
              );
              return {
                id: rule.id || undefined,
                sourceFieldId: matched ? matched.id : (rule.sourceFieldId || rule.sourceFieldKey),
                operator: rule.operator || "EQUALS",
                value: rule.value !== undefined ? String(rule.value) : "",
              };
            });
          }

          rowsToInsert.push({
            formId,
            label: added.label,
            labelKey,
            type: added.type,
            description: added.description ?? null,
            placeholder: added.placeholder ?? null,
            options: added.options ? added.options.filter(Boolean) : null,
            isRequired: added.isRequired ?? false,
            visibilityRules: fieldVisibilityRules,
            visibilityLogicOperator: added.visibilityLogicOperator || "AND",
            index: fieldIndex,
          });
        }
        
        if (rowsToInsert.length > 0) {
          await tx.insert(formFieldTable).values(rowsToInsert);
        }
      }

      return { snapshotId: snapshotInsert[0]?.id };
    });

    return {
      success: true,
      snapshotId: snapshot.snapshotId,
    };
  }
}

export default AIUsageService;
