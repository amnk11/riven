"use client";

import React from "react";
import type {
  FieldValues,
  UseFormRegister,
  UseFormHandleSubmit,
  UseFormSetValue,
  UseFormWatch,
  Control,
  FieldErrors,
  UseFormTrigger,
} from "react-hook-form";
import { ClassicRenderer } from "./ClassicRenderer";
import { ConversationalRenderer } from "./ConversationalRenderer";
import type { FormThemeConfig } from "./FormThemeContext";
import type { FormField, FormFieldInputComponentType } from "./types";

interface FormRendererProps {
  isEmbedMode?: boolean;
  form: {
    id: string;
    title: string;
    description?: string | null;
    presentationMode?: string | null;
    theme?: FormThemeConfig | null;
    fields: FormField[];
  };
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
}

export function FormRenderer({
  isEmbedMode,
  form,
  FormFieldInputComponent,
  onSubmit,
  wantEmailCopy,
  setWantEmailCopy,
  responseEmail,
  setResponseEmail,
  formFieldValueEmail,
  isSubmitting,
  register,
  handleSubmit,
  setValue,
  watch,
  control,
  errors,
  trigger,
  submitError,
  onDismissError,
}: FormRendererProps) {
  const isConversational =
    form.presentationMode?.toLowerCase() === "conversational";

  if (isConversational) {
    return (
      <ConversationalRenderer
        isEmbedMode={isEmbedMode}
        form={form}
        FormFieldInputComponent={FormFieldInputComponent}
        onSubmit={onSubmit}
        wantEmailCopy={wantEmailCopy}
        setWantEmailCopy={setWantEmailCopy}
        responseEmail={responseEmail}
        setResponseEmail={setResponseEmail}
        formFieldValueEmail={formFieldValueEmail}
        isSubmitting={isSubmitting}
        register={register}
        handleSubmit={handleSubmit}
        setValue={setValue}
        watch={watch}
        control={control}
        errors={errors}
        trigger={trigger}
        submitError={submitError}
        onDismissError={onDismissError}
      />
    );
  }

  return (
    <ClassicRenderer
      isEmbedMode={isEmbedMode}
      form={form}
      FormFieldInputComponent={FormFieldInputComponent}
      onSubmit={onSubmit}
      wantEmailCopy={wantEmailCopy}
      setWantEmailCopy={setWantEmailCopy}
      responseEmail={responseEmail}
      setResponseEmail={setResponseEmail}
      formFieldValueEmail={formFieldValueEmail}
      isSubmitting={isSubmitting}
      register={register}
      handleSubmit={handleSubmit}
      setValue={setValue}
      watch={watch}
      control={control}
      errors={errors}
      submitError={submitError}
      onDismissError={onDismissError}
    />
  );
}
