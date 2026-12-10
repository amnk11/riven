import React from "react";
import type { FieldValues, UseFormRegister, UseFormSetValue, UseFormWatch, Control, FieldErrors, UseFormTrigger, UseFormHandleSubmit } from "react-hook-form";
import type { FormThemeConfig } from "./FormThemeContext";

export type FieldType =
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
  | "YES_NO"
  | "PASSWORD"
  | "TEXT";

export type FormField = {
  id: string;
  label: string;
  labelKey: string;
  type: FieldType | string;
  description?: string | null;
  placeholder?: string | null;
  options?: string[] | null;
  isRequired?: boolean | null;
  index: string;
  logicRules?: unknown;
  visibilityRules?: unknown;
  visibilityLogicOperator?: string | null;
};

export type FormFieldInputComponentType = React.ComponentType<{
  field: FormField;
  register: UseFormRegister<FieldValues>;
  setValue: UseFormSetValue<FieldValues>;
  watch: UseFormWatch<FieldValues>;
  control?: Control<FieldValues>;
  errors: FieldErrors<FieldValues>;
  variant?: "classic" | "conversational";
  stepIndex?: number;
  totalSteps?: number;
}>;

export interface ClassicThemeProps {
  isEmbedMode?: boolean;
  form: {
    id: string;
    title: string;
    description?: string | null;
    theme?: FormThemeConfig | null;
    fields: FormField[];
  };
  sortedFields: FormField[];
  FormFieldInputComponent: FormFieldInputComponentType;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  wantEmailCopy: boolean;
  setWantEmailCopy: (val: boolean) => void;
  responseEmail: string;
  setResponseEmail: (val: string) => void;
  formFieldValueEmail: string;
  isSubmitting: boolean;
  register: UseFormRegister<FieldValues>;
  handleSubmit: UseFormHandleSubmit<FieldValues>;
  setValue: UseFormSetValue<FieldValues>;
  watch: UseFormWatch<FieldValues>;
  control?: Control<FieldValues>;
  errors: FieldErrors<FieldValues>;
  submitError?: string | null;
  onDismissError?: () => void;
  renderSubmitError: () => React.ReactNode;
}

export interface ConversationalThemeProps {
  isEmbedMode?: boolean;
  form: {
    id: string;
    title: string;
    description?: string | null;
    theme?: FormThemeConfig | null;
    fields: FormField[];
  };
  sortedFields: FormField[];
  currentField?: FormField;
  currentIndex: number;
  totalQuestions: number;
  progressPercent: number;
  estimatedTime: string;
  step: "WELCOME" | "QUESTION" | "REVIEW";
  setStep: (step: "WELCOME" | "QUESTION" | "REVIEW") => void;
  setCurrentIndex: (idx: number) => void;
  handleNext: () => void;
  handlePrev: () => void;
  FormFieldInputComponent: FormFieldInputComponentType;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  wantEmailCopy: boolean;
  setWantEmailCopy: (val: boolean) => void;
  responseEmail: string;
  setResponseEmail: (val: string) => void;
  formFieldValueEmail: string;
  isSubmitting: boolean;
  register: UseFormRegister<FieldValues>;
  handleSubmit: UseFormHandleSubmit<FieldValues>;
  setValue: UseFormSetValue<FieldValues>;
  watch: UseFormWatch<FieldValues>;
  control?: Control<FieldValues>;
  errors: FieldErrors<FieldValues>;
  trigger: UseFormTrigger<FieldValues>;
  submitError?: string | null;
  onDismissError?: () => void;
  renderSubmitError: () => React.ReactNode;
  getDisplayValueForReview: (field: FormField) => { displayVal: string; hasAnswer: boolean };
}
