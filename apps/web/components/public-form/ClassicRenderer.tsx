"use client";

import React from "react";
import type { FieldValues, UseFormRegister, UseFormHandleSubmit, UseFormSetValue, UseFormWatch, Control, FieldErrors } from "react-hook-form";
import { ThemedSubmitError } from "~/components/public-form/ThemedSubmitError";
import { FormThemeProvider, useFormTheme } from "~/components/public-form/FormThemeContext";
import type { FormThemeConfig } from "~/components/public-form/FormThemeContext";
import { CanvasWrapper } from "~/components/public-form/AdaptiveCanvas";
import { getClassicTheme } from "~/components/public-form/themes/registry";
import type { FormField, FormFieldInputComponentType } from "~/components/public-form/types";

interface ClassicRendererProps {
  isEmbedMode?: boolean;
  form: {
    id: string;
    title: string;
    description?: string | null;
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
  submitError?: string | null;
  onDismissError?: () => void;
}

export function ClassicRenderer(props: ClassicRendererProps) {
  return (
    <FormThemeProvider themeConfig={props.form.theme || null}>
      <CanvasWrapper isEmbedMode={props.isEmbedMode}>
        <ClassicRendererContent {...props} />
      </CanvasWrapper>
    </FormThemeProvider>
  );
}

function ClassicRendererContent(props: ClassicRendererProps) {
  const t = useFormTheme();
  const templateId = t.templateId || "modern-minimal";

  const sortedFields = [...(props.form.fields ?? [])].sort(
    (a, b) => parseFloat(a.index) - parseFloat(b.index),
  );

  const renderSubmitError = () =>
    props.submitError ? (
      <ThemedSubmitError
        error={props.submitError}
        onDismiss={props.onDismissError}
        className="mt-6"
      />
    ) : null;

  // Resolve dedicated classic theme component from registry
  const ThemeComponent = getClassicTheme(templateId);

  return (
    <ThemeComponent
      {...props}
      sortedFields={sortedFields}
      renderSubmitError={renderSubmitError}
    />
  );
}
