import {
  EditFormRequest,
  FormEditDiff,
  GeneratedFormSchema,
  GenerateFormRequest,
  AIResponse,
} from "./types";
import { GroqProvider } from "./providers/groq";
import { GeminiProvider } from "./providers/gemini";
import { AIProviderRouter } from "./providers/router";
import { SYSTEM_PROMPT } from "./prompts/system";
import { buildFormGenerationPrompt } from "./prompts/form-generation";
import { buildFormEditingPrompt } from "./prompts/form-editing";
import {
  detectPromptInjection,
  sanitizeGeneratedForm,
  sanitizeUserPrompt,
} from "./validation/sanitizer";
import {
  formEditDiffSchema,
  generatedFormSchema,
} from "./validation/form-schema";
import {
  batchSubmissionAnalysisSchema,
  formDigestSchema,
  submissionQueryAnswerSchema,
} from "./validation/submission-intelligence";
import {
  buildSubmissionAnalysisPrompt,
  buildFormDigestPrompt,
  buildSubmissionQueryPrompt,
} from "./prompts/submission-intelligence";
import {
  AnalyzeSubmissionsRequest,
  AnalyzeSubmissionsResult,
  GenerateDigestRequest,
  GenerateDigestResult,
  QuerySubmissionsRequest,
  QuerySubmissionsResult,
} from "./types";
import { AIPromptInjectionError, AIValidationError } from "./errors";
import { aiEnv } from "./env";
import { logger } from "@repo/logger";

const SUBMISSION_INTELLIGENCE_SYSTEM_PROMPT = `You are Riven Submission Intelligence, an expert data analyst for form responses. Your task is to analyze form submissions and provide structured insights. Output MUST be valid JSON conforming strictly to the requested schema. Do NOT include markdown code blocks, comments, or text outside the JSON object.`;

export interface GenerateFormResult {
  form: GeneratedFormSchema;
  response: AIResponse<GeneratedFormSchema>;
  fallbackUsed: boolean;
  attempts: number;
}

export interface EditFormResult {
  diff: FormEditDiff;
  response: AIResponse<FormEditDiff>;
  fallbackUsed: boolean;
  attempts: number;
}

export class AIService {
  private router: AIProviderRouter;

  constructor(customRouter?: AIProviderRouter) {
    if (customRouter) {
      this.router = customRouter;
    } else {
      const groq = new GroqProvider();
      const gemini = new GeminiProvider();

      if (aiEnv.DEFAULT_AI_PROVIDER === "gemini") {
        this.router = new AIProviderRouter({
          primary: gemini,
          fallback: groq,
        });
      } else {
        this.router = new AIProviderRouter({
          primary: groq,
          fallback: gemini,
        });
      }
    }
  }

  async generateForm(request: GenerateFormRequest): Promise<GenerateFormResult> {
    const { prompt, presentationMode, requestId } = request;

    // 1. Sanitize user prompt
    const cleanPrompt = sanitizeUserPrompt(prompt);
    if (!cleanPrompt) {
      throw new AIValidationError("Form prompt cannot be empty");
    }

    // 2. Prompt injection check
    const injectionCheck = detectPromptInjection(cleanPrompt);
    if (injectionCheck.isSuspicious) {
      logger.warn("Prompt injection attempt blocked", {
        reason: injectionCheck.reason,
        requestId,
      });
      throw new AIPromptInjectionError(
        `Input rejected: ${injectionCheck.reason}`,
        { details: { reason: injectionCheck.reason } }
      );
    }

    // 3. Build prompts
    const userPrompt = buildFormGenerationPrompt(
      cleanPrompt,
      presentationMode
    );

    // 4. Execute router
    const { response, fallbackUsed, attempts } =
      await this.router.execute<GeneratedFormSchema>({
        systemPrompt: SYSTEM_PROMPT,
        userPrompt,
        requestId,
      });

    // 5. Sanitize generated output first (truncates long labels, strips HTML, etc.)
    const sanitizedForm = sanitizeGeneratedForm(
      response.data as GeneratedFormSchema
    );

    // 6. Schema validation on the sanitized form
    const validationResult = generatedFormSchema.safeParse(sanitizedForm);
    if (!validationResult.success) {
      logger.error("AI form schema validation failed", {
        errors: validationResult.error.format(),
        raw: response.data,
        requestId,
      });
      throw new AIValidationError(
        `Generated form structure failed schema validation: ${validationResult.error.message}`,
        { details: validationResult.error.flatten() }
      );
    }

    return {
      form: validationResult.data as GeneratedFormSchema,
      response: {
        ...response,
        data: validationResult.data as GeneratedFormSchema,
      },
      fallbackUsed,
      attempts,
    };
  }

  async editForm(request: EditFormRequest): Promise<EditFormResult> {
    const { form, instruction, requestId } = request;

    // 1. Sanitize user instruction
    const cleanInstruction = sanitizeUserPrompt(instruction);
    if (!cleanInstruction) {
      throw new AIValidationError("Edit instruction cannot be empty");
    }

    // 2. Prompt injection check
    const injectionCheck = detectPromptInjection(cleanInstruction);
    if (injectionCheck.isSuspicious) {
      logger.warn("Prompt injection attempt blocked in edit instruction", {
        reason: injectionCheck.reason,
        requestId,
      });
      throw new AIPromptInjectionError(
        `Input rejected: ${injectionCheck.reason}`,
        { details: { reason: injectionCheck.reason } }
      );
    }

    // 3. Build prompt
    const userPrompt = buildFormEditingPrompt(form, cleanInstruction);

    // 4. Execute router
    const { response, fallbackUsed, attempts } =
      await this.router.execute<FormEditDiff>({
        systemPrompt: SYSTEM_PROMPT,
        userPrompt,
        requestId,
      });

    // 5. Schema validation
    const validationResult = formEditDiffSchema.safeParse(response.data);
    if (!validationResult.success) {
      logger.error("AI form edit diff validation failed", {
        errors: validationResult.error.format(),
        raw: response.data,
        requestId,
      });
      throw new AIValidationError(
        `Form edit response failed schema validation: ${validationResult.error.message}`,
        { details: validationResult.error.flatten() }
      );
    }

    return {
      diff: validationResult.data as FormEditDiff,
      response: {
        ...response,
        data: validationResult.data as FormEditDiff,
      },
      fallbackUsed,
      attempts,
    };
  }

  async analyzeSubmissions(request: AnalyzeSubmissionsRequest): Promise<AnalyzeSubmissionsResult> {
    const { formTitle, submissions, requestId } = request;

    if (!submissions || submissions.length === 0) {
      throw new AIValidationError("Submissions array cannot be empty");
    }

    const userPrompt = buildSubmissionAnalysisPrompt(formTitle, submissions);

    const { response, fallbackUsed, attempts } = await this.router.execute<any>({
      systemPrompt: SUBMISSION_INTELLIGENCE_SYSTEM_PROMPT,
      userPrompt,
      requestId,
    });

    const validationResult = batchSubmissionAnalysisSchema.safeParse(response.data);
    if (!validationResult.success) {
      logger.error("AI analyze submissions schema validation failed", {
        errors: validationResult.error.format(),
        raw: response.data,
        requestId,
      });
      throw new AIValidationError(
        `Analyze submissions response failed schema validation: ${validationResult.error.message}`,
        { details: validationResult.error.flatten() }
      );
    }

    return {
      results: validationResult.data.results,
      response: {
        ...response,
        data: validationResult.data,
      },
      fallbackUsed,
      attempts,
    };
  }

  async generateDigest(request: GenerateDigestRequest): Promise<GenerateDigestResult> {
    const { formTitle, totalSubmissions, sentimentBreakdown, submissionSummaries, requestId } = request;

    const userPrompt = buildFormDigestPrompt(
      formTitle,
      totalSubmissions,
      sentimentBreakdown,
      submissionSummaries
    );

    const { response, fallbackUsed, attempts } = await this.router.execute<any>({
      systemPrompt: SUBMISSION_INTELLIGENCE_SYSTEM_PROMPT,
      userPrompt,
      requestId,
    });

    const validationResult = formDigestSchema.safeParse(response.data);
    if (!validationResult.success) {
      logger.error("AI form digest schema validation failed", {
        errors: validationResult.error.format(),
        raw: response.data,
        requestId,
      });
      throw new AIValidationError(
        `Form digest response failed schema validation: ${validationResult.error.message}`,
        { details: validationResult.error.flatten() }
      );
    }

    return {
      digest: validationResult.data,
      response: {
        ...response,
        data: validationResult.data,
      },
      fallbackUsed,
      attempts,
    };
  }

  async querySubmissions(request: QuerySubmissionsRequest): Promise<QuerySubmissionsResult> {
    const { formTitle, submissions, question, requestId } = request;

    const cleanQuestion = sanitizeUserPrompt(question);
    if (!cleanQuestion) {
      throw new AIValidationError("Query question cannot be empty");
    }

    const injectionCheck = detectPromptInjection(cleanQuestion);
    if (injectionCheck.isSuspicious) {
      logger.warn("Prompt injection attempt blocked in query submissions", {
        reason: injectionCheck.reason,
        requestId,
      });
      throw new AIPromptInjectionError(
        `Input rejected: ${injectionCheck.reason}`,
        { details: { reason: injectionCheck.reason } }
      );
    }

    const userPrompt = buildSubmissionQueryPrompt(formTitle, submissions, cleanQuestion);

    const { response, fallbackUsed, attempts } = await this.router.execute<any>({
      systemPrompt: SUBMISSION_INTELLIGENCE_SYSTEM_PROMPT,
      userPrompt,
      requestId,
    });

    const validationResult = submissionQueryAnswerSchema.safeParse(response.data);
    if (!validationResult.success) {
      logger.error("AI query submissions schema validation failed", {
        errors: validationResult.error.format(),
        raw: response.data,
        requestId,
      });
      throw new AIValidationError(
        `Query submissions response failed schema validation: ${validationResult.error.message}`,
        { details: validationResult.error.flatten() }
      );
    }

    return {
      answer: validationResult.data,
      response: {
        ...response,
        data: validationResult.data,
      },
      fallbackUsed,
      attempts,
    };
  }

  async isHealthy(): Promise<{
    healthy: boolean;
    primary: boolean;
    fallback: boolean;
  }> {
    const status = await this.router.isHealthy();
    return {
      healthy: status.primary || status.fallback,
      primary: status.primary,
      fallback: status.fallback,
    };
  }
}

export const aiService = new AIService();
