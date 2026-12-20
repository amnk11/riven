"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { FormRenderer } from "~/components/public-form/FormRenderer";
import { FormFieldInput } from "~/components/public-form/FormFieldInput";
import type { FormField } from "~/components/public-form/types";
import type { TemplateField, FormTemplate, FormThemeConfig, TemplateId } from "~/lib/templates";
import { VISUAL_TEMPLATES } from "~/lib/templates";
import { toast } from "sonner";
import { Monitor, Smartphone } from "lucide-react";

/* ── Helpers ── */

/** Convert TemplateField[] to FormField[] so the real FormRenderer can consume them */
function toFormFields(fields: TemplateField[]): FormField[] {
  return fields.map((f, idx) => ({
    id: `preview_field_${idx}`,
    label: f.label,
    labelKey: f.label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, ""),
    type: f.type,
    description: f.description ?? null,
    placeholder: f.placeholder ?? null,
    options: f.options ?? null,
    isRequired: Boolean(f.isRequired),
    index: String(idx),
  }));
}

/** Derive the correct presentation mode for a given templateId */
function getPresentationMode(templateId?: string): "classic" | "conversational" {
  if (!templateId) return "classic";
  const meta = VISUAL_TEMPLATES.find((v) => v.id === templateId);
  if (meta) return meta.presentationMode;
  if (templateId === "typeform-modern" || templateId === "minimal-float") return "conversational";
  return "classic";
}

/* ── Types ── */

interface LiveTemplatePreviewCanvasProps {
  template: FormTemplate;
  /** Override the theme (when user picks a different theme) */
  themeOverride?: FormThemeConfig;
}

/* ── Component ── */

export function LiveTemplatePreviewCanvas({
  template,
  themeOverride,
}: LiveTemplatePreviewCanvasProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const activeTheme = themeOverride ?? template.theme;
  const templateId = (activeTheme.templateId as TemplateId) || "modern-minimal";
  const presentationMode = getPresentationMode(templateId);

  // Convert template fields to FormField[]
  const formFields = useMemo(() => toFormFields(template.fields), [template.fields]);

  // Build the form object that FormRenderer expects
  const formObject = useMemo(
    () => ({
      id: `preview_${template.id}`,
      title: template.name,
      description: template.description,
      presentationMode,
      theme: activeTheme,
      fields: formFields,
    }),
    [template.id, template.name, template.description, presentationMode, activeTheme, formFields],
  );

  // react-hook-form instance (preview-only, no real submission)
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    control,
    formState: { errors },
  } = useForm({ shouldUnregister: false });

  // Preview-only submit handler — never hits API
  const onPreviewSubmit = useCallback(async () => {
    toast.success("This is a preview! Your real form will look exactly like this.", {
      duration: 3000,
    });
  }, []);

  // Email copy states (dummy for preview)
  const [wantEmailCopy, setWantEmailCopy] = useState(false);
  const [responseEmail, setResponseEmail] = useState("");

  return (
    <div className="flex flex-col h-full">
      {/* Viewport Toggle Bar */}
      <div className="flex items-center justify-center gap-1.5 py-2.5 px-3 border-b border-border bg-card backdrop-blur-sm shrink-0">
        <button
          type="button"
          aria-label="Desktop preview" aria-pressed={viewport === "desktop"}
          onClick={() => setViewport("desktop")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewport === "desktop"
              ? "bg-muted text-foreground border border-border shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Monitor className="size-3.5" />
          <span className="hidden sm:inline">Desktop</span>
        </button>
        <button
          type="button"
          aria-label="Mobile preview" aria-pressed={viewport === "mobile"}
          onClick={() => setViewport("mobile")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewport === "mobile"
              ? "bg-muted text-foreground border border-border shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Smartphone className="size-3.5" />
          <span className="hidden sm:inline">Mobile</span>
        </button>
      </div>

      {/* Live Form Preview Container */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-muted flex justify-center py-4 px-2 sm:px-4">
        <div
          style={{ backgroundColor: activeTheme.backgroundColor, color: activeTheme.textColor }}
          className={`transition-[width] duration-200 ease-out h-fit ${
            viewport === "mobile"
              ? "w-[375px] max-w-full rounded-2xl ring-1 ring-border shadow-md overflow-hidden"
              : "w-full max-w-full"
          }`}
        >
          <FormRenderer
            isEmbedMode
            form={formObject}
            FormFieldInputComponent={FormFieldInput}
            onSubmit={onPreviewSubmit}
            wantEmailCopy={wantEmailCopy}
            setWantEmailCopy={setWantEmailCopy}
            responseEmail={responseEmail}
            setResponseEmail={setResponseEmail}
            formFieldValueEmail=""
            isSubmitting={false}
            register={register}
            handleSubmit={handleSubmit}
            setValue={setValue}
            watch={watch}
            control={control}
            errors={errors}
            trigger={trigger}
          />
        </div>
      </div>
    </div>
  );
}
