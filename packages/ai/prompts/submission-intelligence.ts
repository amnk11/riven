export interface SubmissionDataForAnalysis {
  index: number;
  answers: { label: string; value: string; type: string }[];
}

export function buildSubmissionAnalysisPrompt(
  formTitle: string,
  submissions: SubmissionDataForAnalysis[]
): string {
  const formattedSubmissions = submissions
    .map((sub) => {
      const answersText = sub.answers
        .map((a) => `Q: [${a.label}] (${a.type}) → A: [${a.value}]`)
        .join("\n");
      return `=== Submission #${sub.index} ===\n${answersText}`;
    })
    .join("\n\n");

  return `Form Title: ${formTitle}

Analyze the following form submissions.
For each submission, provide:
1. Sentiment: POSITIVE, NEUTRAL, or NEGATIVE. Analyze open-text answers for sentiment.
2. Sentiment Score: Confidence between 0.00 and 1.00.
3. Summary: A 1-2 sentence summary.
4. Key Tags: Infer 2-5 category tags from content (e.g., "Billing", "Feature Request", "Bug Report", "Enterprise", "Urgent").
5. Lead Score: 0 to 100 based on completeness, response quality, engagement (detailed answers = higher score).
6. Is Spam: True if gibberish, repetitive characters, or suspicious patterns are detected.
7. Spam Reason: Reason if marked as spam.

Submissions to analyze:
${formattedSubmissions}

Instruct AI to return JSON: { "results": [ { "submissionIndex": number, "sentiment": string, "sentimentScore": number, "summary": string, "keyTags": string[], "leadScore": number, "isSpam": boolean, "spamReason": string | null } ] }
Return only valid raw JSON.`;
}

export interface SubmissionSummaryForDigest {
  sentiment: string;
  summary: string;
  keyTags: string[];
  leadScore: number;
}

export function buildFormDigestPrompt(
  formTitle: string,
  totalSubmissions: number,
  sentimentBreakdown: { positive: number; neutral: number; negative: number },
  submissionSummaries: SubmissionSummaryForDigest[]
): string {
  const formattedSummaries = submissionSummaries
    .map((sub, i) => `Submission ${i + 1}: Sentiment: ${sub.sentiment} | Tags: ${sub.keyTags.join(", ")} | Lead Score: ${sub.leadScore}\nSummary: ${sub.summary}`)
    .join("\n\n");

  return `Form Title: ${formTitle}
Total Submissions: ${totalSubmissions}
Sentiment Breakdown: Positive: ${sentimentBreakdown.positive}, Neutral: ${sentimentBreakdown.neutral}, Negative: ${sentimentBreakdown.negative}

Below are summaries of the submissions.
Synthesize an executive summary, extract recurring themes, identify pain points, and suggest actionable recommendations.

Submission Summaries:
${formattedSummaries}

Instruct AI to return JSON: { "overallSentiment": "POSITIVE"|"NEUTRAL"|"NEGATIVE"|"MIXED", "executiveSummary": string, "keyThemes": [ { "theme": string, "count": number, "sentiment": "POSITIVE"|"NEUTRAL"|"NEGATIVE" } ], "topRequests": string[], "painPoints": string[], "recommendedActions": string[] }
Return only valid raw JSON.`;
}

export function buildSubmissionQueryPrompt(
  formTitle: string,
  submissions: { id: string; sentiment: string; summary: string; keyAnswers: string }[],
  question: string
): string {
  const formattedRows = submissions
    .map((sub) => `#${sub.id.substring(0, 8)} | ${sub.sentiment} | ${sub.summary} | ${sub.keyAnswers}`)
    .join("\n");

  return `Form Title: ${formTitle}

You must answer a user query based on the following context of form submissions.
Each row represents a submission formatted as: #ID | Sentiment | Summary | Key Answers

Submissions Context:
${formattedRows}

Question: ${question}

Answer the question accurately based on the context provided. Cite specific submission IDs in your response when referencing specific data points.

Instruct AI to return JSON: { "answer": string, "citedSubmissionIds": string[], "highlights": string[] }
Return only valid raw JSON.`;
}
