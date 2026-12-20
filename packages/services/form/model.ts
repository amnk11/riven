import { fieldTypeEnum } from "@repo/database/models/form-field";
const fieldTypes = fieldTypeEnum.enumValues;
import { z } from "zod";

export const initialFieldSchema = z.object({
  label: z.string().min(1).max(100),
  type: z.enum(fieldTypes),
  description: z.string().max(300).optional().nullable(),
  placeholder: z.string().max(300).optional().nullable(),
  options: z.array(z.string().max(100)).max(50).optional().nullable(),
  isRequired: z.boolean().optional().nullable(),
  visibilityRules: z
    .array(
      z.object({
        id: z.string().optional().nullable(),
        sourceFieldKey: z.string().optional().nullable(),
        sourceFieldId: z.string().optional().nullable(),
        operator: z.string().optional().nullable(),
        value: z.string().optional().nullable(),
      })
    )
    .optional()
    .nullable(),
  visibilityLogicOperator: z.enum(["AND", "OR"]).optional().nullable(),
});

export const createFormInput = z.object({
  title: z.string().min(1).max(55).describe("Title of the form"),
  description: z.string().max(300).optional().describe("Description of the form"),
  createdBy: z.string().describe("UUID of the user creating the form"),
  presentationMode: z.string().max(30).optional().describe("Presentation mode (classic or conversational)"),
  theme: z.record(z.string(), z.unknown()).optional().describe("Theme configuration object"),
  requestId: z.string().uuid().optional(),
    initialFields: z.array(initialFieldSchema).max(50).optional().describe("Initial fields to seed from template"),
});

export type CreateFormInputType = z.infer<typeof createFormInput>;

export const listFormsByUserIdInput = z.object({
  userId: z.string().describe("UUID of the user"),
});

export type ListFormsByUserIdInputType = z.infer<typeof listFormsByUserIdInput>;

export const getFormByIdInput = z.object({
  formId: z.string().uuid().describe('UUID of the form'),
});

export type GetFormByIdInputType = z.infer<typeof getFormByIdInput>;

export const getOwnerFormByIdInput = z.object({
  formId: z.string().uuid().describe('UUID of the form'),
  userId: z.string().describe('UUID of the requesting user'),
});

export type GetOwnerFormByIdInputType = z.infer<typeof getOwnerFormByIdInput>;

export const togglePublishFormInput = z.object({
  formId: z.string().uuid().describe('UUID of the form'),
  userId: z.string().describe('UUID of the requesting user'),
  isPublished: z.boolean().describe('Published status flag'),
});

export type TogglePublishFormInputType = z.infer<typeof togglePublishFormInput>;

export const deleteFormInput = z.object({
  formId: z.string().uuid().describe('UUID of the form to delete'),
  userId: z.string().describe('UUID of the requesting user'),
});

export type DeleteFormInputType = z.infer<typeof deleteFormInput>;

export const updateFormInput = z.object({
  formId: z.string().uuid().describe('UUID of the form to update'),
  userId: z.string().describe('UUID of the requesting user'),
  title: z.string().min(1).max(55).optional().describe('Title of the form'),
  description: z.string().max(300).nullable().optional().describe('Description of the form'),
  presentationMode: z.string().max(30).optional().describe('Presentation mode'),
  theme: z.record(z.string(), z.unknown()).nullable().optional().describe('Theme configuration'),
  visualFlow: z.unknown().nullable().optional().describe('Visual Flow layout metadata'),
});

export type UpdateFormInputType = z.infer<typeof updateFormInput>;



