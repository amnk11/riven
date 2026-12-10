"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { FieldValues } from "react-hook-form";
import { useSubmitForm } from "~/hooks/api/form";
import { evaluateFormVisibility } from "~/lib/evaluator";
import type { EvaluatorField } from "~/lib/evaluator";
import { sendEmbedEvent } from "~/lib/embed/events";
import { EMBED_EVENTS } from "~/lib/embed/types";
import posthog from "posthog-js";
import type { FormField } from "./types";

interface UsePublicFormEngineOptions {
  formId: string;
  form?: {
    id?: string;
    title?: string;
    description?: string | null;
    presentationMode?: string | null;
    theme?: unknown;
    fields?: FormField[];
  } | null;
  isEmbedMode?: boolean;
}

export function usePublicFormEngine({
  formId,
  form,
  isEmbedMode,
}: UsePublicFormEngineOptions) {
  const attemptId = useRef<string | undefined>(undefined);
  const { submitFormAsync } = useSubmitForm();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [wantEmailCopy, setWantEmailCopy] = useState(false);
  const [responseEmail, setResponseEmail] = useState("");
  const [emailCopySent, setEmailCopySent] = useState(false);

  const getStoredValues = (): FieldValues => {
    if (typeof window === "undefined") return {};
    try {
      const stored = localStorage.getItem(`riven_form_state_${formId}`);
      if (stored) {
        const draft = JSON.parse(stored);
        if (draft.expires > Date.now() && draft.values) return draft.values;
        localStorage.removeItem(`riven_form_state_${formId}`);
      }
    } catch {
      // ignore storage parsing error
    }
    return {};
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({
    shouldUnregister: false,
    defaultValues: getStoredValues(),
  });

  const allValues = watch();

  useEffect(() => {
    if (typeof window === "undefined" || submitted) return;
    const timeoutId = setTimeout(() => {
      try {
        localStorage.setItem(`riven_form_state_${formId}`, JSON.stringify({
          expires: Date.now() + 3600000,
          values: Object.fromEntries((form?.fields ?? []).filter(f => f.type !== "PASSWORD" && f.type !== "FILE_UPLOAD").map(f => [f.id, allValues[f.id]])),
        }));
      } catch {
        // ignore storage write error
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [allValues, formId, submitted, form?.fields]);

  const sortedFields = useMemo(() => {
    return [...(form?.fields ?? [])].sort(
      (a, b) => parseFloat(a.index) - parseFloat(b.index)
    );
  }, [form?.fields]);

  // Extract all source field IDs that affect conditional visibility rules
  const sourceFieldIds = useMemo(() => {
    const ids = new Set<string>();
    for (const field of sortedFields) {
      let rawRules = field.visibilityRules;
      if (typeof rawRules === "string") {
        try {
          rawRules = JSON.parse(rawRules);
        } catch {
          rawRules = [];
        }
      }
      if (rawRules && Array.isArray(rawRules)) {
        for (const rule of rawRules) {
          if (rule.sourceFieldId) ids.add(rule.sourceFieldId);
        }
      }
    }
    return Array.from(ids);
  }, [sortedFields]);

  // Scoped watch: only subscribe to fields that actively affect conditional visibility rules
  const watchedSourceValues = useWatch({
    control,
    name: sourceFieldIds as unknown as readonly string[],
  });

  // Compute reactive visibility map only when source fields change
  const visibilityMap = useMemo(() => {
    if (sourceFieldIds.length === 0) {
      const map: Record<string, boolean> = {};
      for (const field of sortedFields) map[field.id] = true;
      return map;
    }
    const currentData: Record<string, unknown> = {};
    if (Array.isArray(watchedSourceValues)) {
      sourceFieldIds.forEach((id, idx) => {
        currentData[id] = watchedSourceValues[idx];
      });
    } else if (watchedSourceValues && sourceFieldIds.length === 1) {
      currentData[sourceFieldIds[0]!] = watchedSourceValues;
    }
    const fullData = { ...watch(), ...currentData };
    return evaluateFormVisibility(sortedFields as unknown as EvaluatorField[], fullData);
  }, [sortedFields, sourceFieldIds, watchedSourceValues, watch]);

  const prevVisibilityRef = useRef<Record<string, boolean>>({});

  // Cascading update: automatically clear stored answer ONLY when a field transitions from visible to hidden
  useEffect(() => {
    if (!sortedFields || sortedFields.length === 0) return;
    const prevMap = prevVisibilityRef.current;

    for (const field of sortedFields) {
      const isVisible = visibilityMap[field.id] ?? true;
      const wasVisible = prevMap[field.id] ?? true;

      if (wasVisible && !isVisible) {
        setValue(field.id, undefined, { shouldValidate: false, shouldDirty: false, shouldTouch: false });
      }
    }

    prevVisibilityRef.current = visibilityMap;
  }, [sortedFields, visibilityMap, setValue]);

  const visibleFields = useMemo(() => {
    return sortedFields.filter((f) => visibilityMap[f.id] !== false);
  }, [sortedFields, visibilityMap]);

  const emailField = useMemo(() => sortedFields.find((f) => f.type === "EMAIL"), [sortedFields]);
  const watchedEmailValue = useWatch({
    control,
    name: (emailField?.id ?? "") as unknown as string,
  });
  const formFieldValueEmail = emailField
    ? (typeof watchedEmailValue === "string" ? watchedEmailValue : (watch(emailField.id) as string) || "")
    : "";

  // Auto-sync initial response email if user hasn't explicitly modified it
  const userHasEditedEmailRef = useRef(false);
  useEffect(() => {
    if (!userHasEditedEmailRef.current && formFieldValueEmail && !responseEmail) {
      setResponseEmail(formFieldValueEmail);
    }
  }, [formFieldValueEmail, responseEmail]);

  const handleSetResponseEmail = (val: string) => {
    userHasEditedEmailRef.current = true;
    setResponseEmail(val);
  };

  const isSubmittingRef = useRef(false);

  const onSubmit = async (data: Record<string, unknown>, meta?: { historyStack?: string[], currentFieldId?: string }) => {
    if (!form || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmitError(null);
    try {
      const mergedData: Record<string, unknown> = { ...watch(), ...data };
      const finalVisibilityMap = evaluateFormVisibility(sortedFields as unknown as EvaluatorField[], mergedData);

      const isConversational = Boolean(meta?.historyStack);
      const visitedFields = new Set(meta?.historyStack || []);
      if (meta?.currentFieldId) visitedFields.add(meta.currentFieldId);

      const values = sortedFields
        .filter((field: FormField) => {
          if (isConversational) {
            return visitedFields.has(field.id);
          }
          return finalVisibilityMap[field.id] !== false;
        })
        .filter((field: FormField) => {
          const val = mergedData[field.id];
          if (Array.isArray(val)) return val.length > 0;
          if (typeof val === "boolean") return true;
          return val !== undefined && val !== null && String(val).trim() !== "";
        })
        .map((field: FormField) => {
          const val = mergedData[field.id];
          let formattedValue = "";
          if (Array.isArray(val)) {
            // Check if array elements are file metadata objects
            const isFileArray = val.some((item) => typeof item === "object" && item !== null && ("fileUrl" in item || "fileId" in item));
            if (isFileArray) {
              formattedValue = JSON.stringify(val);
            } else {
              formattedValue = JSON.stringify(val); // Safely preserve arrays with commas
            }
          } else if (typeof val === "boolean") {
            formattedValue = val ? "true" : "false";
          } else if (typeof val === "string") {
            formattedValue = val;
          } else {
            formattedValue = String(val ?? "");
          }
          return {
            formFieldId: field.id,
            value: formattedValue,
          };
        });

      const effectiveEmail = responseEmail.trim() || formFieldValueEmail;
      const sendCopyEmail = wantEmailCopy && effectiveEmail ? effectiveEmail : undefined;
      attemptId.current ??= crypto.randomUUID();
      const res = await submitFormAsync({ formId, values, sendCopyEmail, attemptId: attemptId.current });
      posthog.capture("form_submitted", {
        form_id: formId,
        field_count: values.length,
        is_embedded: isEmbedMode,
      });
      if (res.emailAccepted) {
        setEmailCopySent(true);
      }
      setSubmitted(true);
      
      try {
        if (typeof window !== "undefined") {
          localStorage.removeItem(`riven_form_state_${formId}`);
        }
      } catch {
        // ignore localStorage removal error
      }

      // Emit postMessage submit event
      sendEmbedEvent(EMBED_EVENTS.SUBMIT, { formId, success: true, submissionId: res?.id }, formId);
    } catch (err: unknown) {
      console.error("Form submission failed:", err);
      const errorMsg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to submit form. Please check your connection and try again.";
      setSubmitError(errorMsg);
      sendEmbedEvent(
        EMBED_EVENTS.ERROR,
        { formId, message: errorMsg },
        formId,
      );
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return {
    sortedFields,
    visibleFields,
    submitted,
    submitError,
    setSubmitError,
    wantEmailCopy,
    setWantEmailCopy,
    responseEmail,
    setResponseEmail: handleSetResponseEmail,
    emailCopySent,
    formFieldValueEmail,
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    control,
    errors,
    isSubmitting,
    onSubmit,
  };
}
