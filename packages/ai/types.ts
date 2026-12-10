export type AIProviderName = "groq" | "gemini";

export type FormFieldType =
  | "SHORT_TEXT"
  | "LONG_TEXT"
  | "EMAIL"
  | "NUMBER"
  | "PHONE"
  | "URL"
  | "SINGLE_SELECT"
  | "MULTI_SELECT"
  | "CHECKBOX"
  | "RATING"
  | "DATE"
  | "TIME"
  | "FILE_UPLOAD"
  | "TEXT"
  | "YES_NO"
  | "PASSWORD";

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface EstimatedCost {
  inputCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
}

export interface AIRequest {
  systemPrompt: string;
  userPrompt: string;
  responseSchema?: unknown;
  maxTokens?: number;
  temperature?: number;
  requestId?: string;
  model?: string;
}

export interface AIResponse<T> {
  data: T;
  rawText: string;
  usage: TokenUsage;
  provider: AIProviderName;
  model: string;
  latencyMs: number;
  requestId?: string;
  estimatedCost: EstimatedCost;
}

export interface VisibilityRuleItem {
  id?: string;
  sourceFieldKey?: string;
  sourceFieldId?: string;
  operator: string;
  value?: string;
}

export interface GeneratedFormField {
  key?: string;
  label: string;
  type: FormFieldType;
  description?: string;
  placeholder?: string;
  options?: string[];
  isRequired?: boolean;
  visibilityRules?: VisibilityRuleItem[];
  visibilityLogicOperator?: "AND" | "OR";
}

export interface GeneratedFormTheme {
  templateId?: string;
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: string;
  font?: string;
}

export interface GeneratedFormSchema {
  title: string;
  description?: string;
  presentationMode?: "classic" | "conversational";
  theme?: GeneratedFormTheme;
  fields: GeneratedFormField[];
}

export type FormEditAction =
  | "ADD_FIELD"
  | "REMOVE_FIELD"
  | "MODIFY_FIELD"
  | "UPDATE_SETTINGS";

export interface FormEditDiff {
  summary: string;
  actions?: FormEditAction[];
  addedFields?: GeneratedFormField[];
  removedFieldKeys?: string[];
  modifiedFields?: Partial<GeneratedFormField>[];
  titleUpdate?: string;
  descriptionUpdate?: string;
  presentationModeUpdate?: "classic" | "conversational";
}

export interface ExistingFormData {
  title: string;
  description?: string;
  presentationMode?: "classic" | "conversational";
  fields: GeneratedFormField[];
}

export interface AIProvider {
  readonly name: AIProviderName;
  generateStructuredOutput<T>(request: AIRequest): Promise<AIResponse<T>>;
  isHealthy(): Promise<boolean>;
}

export interface GenerateFormRequest {
  prompt: string;
  presentationMode?: "classic" | "conversational";
  requestId?: string;
}

export interface EditFormRequest {
  form: ExistingFormData;
  instruction: string;
  requestId?: string;
}

export interface SubmissionAnalysisItem {
  submissionIndex?: number | null;
  sentiment: string;
  sentimentScore: number;
  summary: string;
  keyTags: string[];
  leadScore: number;
  isSpam: boolean;
  spamReason?: string | null;
}

export interface FormDigest {
  overallSentiment: string;
  executiveSummary: string;
  keyThemes: { theme: string; count: number; sentiment: string }[];
  topRequests: string[];
  painPoints: string[];
  recommendedActions: string[];
}

export interface SubmissionQueryAnswer {
  answer: string;
  citedSubmissionIds: string[];
  highlights: string[];
}

export interface AnalyzeSubmissionsRequest {
  formTitle: string;
  submissions: { index: number; answers: { label: string; value: string; type: string }[] }[];
  requestId?: string;
}

export interface AnalyzeSubmissionsResult {
  results: SubmissionAnalysisItem[];
  response: AIResponse<any>;
  fallbackUsed: boolean;
  attempts: number;
}

export interface GenerateDigestRequest {
  formTitle: string;
  totalSubmissions: number;
  sentimentBreakdown: { positive: number; neutral: number; negative: number };
  submissionSummaries: { sentiment: string; summary: string; keyTags: string[]; leadScore: number }[];
  requestId?: string;
}

export interface GenerateDigestResult {
  digest: FormDigest;
  response: AIResponse<any>;
  fallbackUsed: boolean;
  attempts: number;
}

export interface QuerySubmissionsRequest {
  formTitle: string;
  submissions: { id: string; sentiment: string; summary: string; keyAnswers: string }[];
  question: string;
  requestId?: string;
}

export interface QuerySubmissionsResult {
  answer: SubmissionQueryAnswer;
  response: AIResponse<any>;
  fallbackUsed: boolean;
  attempts: number;
}
