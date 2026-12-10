import UserService from "@repo/services/user";
import FormService from "@repo/services/form";
import FormFieldService from "@repo/services/form-field";
import FormSubmissionSerivce from "@repo/services/form-submission";
import StorageService from "@repo/services/storage";
import AIUsageService from "@repo/services/ai-usage";
import { aiService } from "@repo/ai";

export const userService = new UserService();

export const formService = new FormService();

export const formFieldService = new FormFieldService();

export const formSubmissionService = new FormSubmissionSerivce();

export const storageService = new StorageService();

export const aiUsageService = new AIUsageService();

import SubmissionIntelligenceService from "@repo/services/submission-intelligence";
export const submissionIntelligenceService = SubmissionIntelligenceService;

import { integrationService } from "@repo/services/integrations";
export { integrationService };

export { aiService };
