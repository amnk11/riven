"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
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
import { ThemedSubmitError } from "~/components/public-form/ThemedSubmitError";
import { FormThemeProvider, useFormTheme } from "~/components/public-form/FormThemeContext";
import type { FormThemeConfig } from "~/components/public-form/FormThemeContext";
import { CanvasWrapper } from "~/components/public-form/AdaptiveCanvas";
import { getConversationalTheme } from "~/components/public-form/themes/registry";
import { sendEmbedEvent } from "~/lib/embed/events";
import { EMBED_EVENTS } from "~/lib/embed/types";
import type { FormField, FormFieldInputComponentType } from "~/components/public-form/types";

interface ConversationalRendererProps {
  isEmbedMode?: boolean;
  form: {
    id: string;
    title: string;
    description?: string | null;
    theme?: FormThemeConfig | null;
    fields: FormField[];
  };
  FormFieldInputComponent: FormFieldInputComponentType;
  onSubmit: (data: Record<string, unknown>, meta?: { historyStack?: string[], currentFieldId?: string }) => Promise<void>;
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

export function ConversationalRenderer(props: ConversationalRendererProps) {
  return (
    <FormThemeProvider themeConfig={props.form.theme}>
      <CanvasWrapper isEmbedMode={props.isEmbedMode}>
        <ConversationalRendererContent {...props} />
      </CanvasWrapper>
    </FormThemeProvider>
  );
}

function ConversationalRendererContent(props: ConversationalRendererProps) {
  const {
    isEmbedMode,
    form,
    watch,
    trigger,
    submitError,
    onDismissError,
  } = props;

  const t = useFormTheme();
  const templateId = t.templateId || "typeform-modern";

  const sortedFields = useMemo(
    () =>
      [...(form.fields ?? [])].sort(
        (a, b) => parseFloat(a.index) - parseFloat(b.index)
      ),
    [form.fields]
  );

  const totalQuestions = sortedFields.length;
  const estimatedTime = `${Math.max(1, Math.ceil(totalQuestions * 0.5))} min`;

  const [step, setStep] = useState<"WELCOME" | "QUESTION" | "REVIEW">("WELCOME");
  const [currentFieldId, setCurrentFieldId] = useState<string | null>(null);
  const [historyStack, setHistoryStack] = useState<string[]>([]);

  const currentIndex = useMemo(() => {
    if (totalQuestions === 0) return 0;
    if (!currentFieldId) return 0;
    const idx = sortedFields.findIndex((f) => f.id === currentFieldId);
    if (idx !== -1) return idx;

    // Fallback: If current field is hidden, try to go back in history
    for (let i = historyStack.length - 1; i >= 0; i--) {
      const pastIdx = sortedFields.findIndex((f) => f.id === historyStack[i]);
      if (pastIdx !== -1) return pastIdx;
    }
    return 0;
  }, [currentFieldId, sortedFields, historyStack, totalQuestions]);

  const currentField = sortedFields[currentIndex];

  useEffect(() => {
    if (currentField && currentField.id !== currentFieldId) {
      setCurrentFieldId(currentField.id);
    }
  }, [currentIndex, currentField, currentFieldId]);

  const customSetCurrentIndex = useCallback(
    (indexOrUpdater: number | ((prev: number) => number)) => {
      const newIndex = typeof indexOrUpdater === "function" ? indexOrUpdater(currentIndex) : indexOrUpdater;
      if (newIndex >= 0 && newIndex < sortedFields.length) {
        const fieldId = sortedFields[newIndex]?.id;
        if (fieldId) {
          setHistoryStack((prev) => {
            const idx = prev.indexOf(fieldId);
            if (idx !== -1) {
              return prev.slice(0, idx);
            }
            return sortedFields.slice(0, newIndex).map(f => f.id);
          });
          setCurrentFieldId(fieldId);
        }
      }
    },
    [currentIndex, sortedFields]
  );

  useEffect(() => {
    if (step === "QUESTION" && totalQuestions > 0 && currentIndex >= totalQuestions) {
      customSetCurrentIndex(Math.max(0, totalQuestions - 1));
    }
    if (isEmbedMode) {
      sendEmbedEvent(
        EMBED_EVENTS.PAGE_CHANGE,
        {
          formId: form.id,
          stepIndex: currentIndex,
          totalSteps: totalQuestions,
          stepName: step,
        },
        form.id
      );
    }
  }, [step, currentIndex, totalQuestions, isEmbedMode, form.id, customSetCurrentIndex]);

  const validateCurrentField = useCallback(async (): Promise<boolean> => {
    if (!currentField) return true;
    if (currentField.isRequired) {
      const val = watch(currentField.id);
      if (currentField.type === "CHECKBOX" && val !== true) {
        await trigger(currentField.id);
        return false;
      }
      if (Array.isArray(val) && val.length === 0) {
        await trigger(currentField.id);
        return false;
      }
      if (val === undefined || val === null || String(val).trim() === "") {
        await trigger(currentField.id);
        return false;
      }
    }
    const isValid = await trigger(currentField.id);
    return isValid;
  }, [currentField, trigger, watch]);

  const handleNext = useCallback(async () => {
    const isValid = await validateCurrentField();
    if (!isValid) return;

    if (currentField) {
      setHistoryStack((prev) => [...prev, currentField.id]);
      const rawRules = currentField.logicRules;
      let rules: Array<{ condition: string; value: string; targetFieldId: string }> = [];
      if (typeof rawRules === "string") {
        try {
          rules = JSON.parse(rawRules);
        } catch {
          // ignore malformed JSON
        }
      } else if (Array.isArray(rawRules)) {
        rules = rawRules as Array<{ condition: string; value: string; targetFieldId: string }>;
      }

      if (rules.length > 0) {
        const val = watch(currentField.id);
        for (const r of rules) {
          let match = false;
          if (r.condition === "equals" && String(val) === String(r.value)) match = true;
          if (r.condition === "notEquals" && String(val) !== String(r.value)) match = true;
          if (match && r.targetFieldId) {
            const targetIdx = sortedFields.findIndex((f) => f.id === r.targetFieldId);
            if (targetIdx !== -1) {
              setCurrentFieldId(r.targetFieldId);
              return;
            }
          }
        }
      }
    }

    if (currentIndex < totalQuestions - 1) {
      const nextId = sortedFields[currentIndex + 1]?.id;
      if (nextId) setCurrentFieldId(nextId);
    } else {
      setStep("REVIEW");
    }
  }, [currentIndex, totalQuestions, validateCurrentField, currentField, watch, sortedFields]);

  const handlePrev = useCallback(() => {
    if (historyStack.length > 0) {
      const newStack = [...historyStack];
      let prevId = newStack.pop();
      // Keep popping until we find a field that is still visible
      while (prevId && sortedFields.findIndex(f => f.id === prevId) === -1) {
          prevId = newStack.length > 0 ? newStack.pop() : undefined;
      }
      setHistoryStack(newStack);
      if (prevId) {
        setCurrentFieldId(prevId);
        return;
      }
    }
    
    if (currentIndex > 0) {
      const prevId = sortedFields[currentIndex - 1]?.id;
      if (prevId) setCurrentFieldId(prevId);
    } else {
      setStep("WELCOME");
    }
  }, [historyStack, currentIndex, sortedFields]);

  // Global Keyboard shortcuts (only for standard conversational themes; dark-command has dedicated shell handlers)
  useEffect(() => {
    if (templateId === "dark-command") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isTyping =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement ||
        (activeEl as HTMLElement)?.isContentEditable;

      if (step === "WELCOME") {
        if (e.key === "Enter" && !isTyping) {
          e.preventDefault();
          setStep("QUESTION");
        }
      } else if (step === "QUESTION") {
        if (e.key === "Enter") {
          // Ignore if user is interacting with a button or anchor
          if (
            activeEl instanceof HTMLButtonElement ||
            activeEl instanceof HTMLAnchorElement ||
            activeEl?.getAttribute("role") === "button"
          ) {
            return;
          }

          // Inside a multiline textarea: Ctrl+Enter or Cmd+Enter advances to next question; regular Enter inserts a newline
          if (activeEl instanceof HTMLTextAreaElement) {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              handleNext();
            }
            return;
          }
          // Don't auto-advance while inside native date/time/file pickers
          if (activeEl instanceof HTMLInputElement && ["date", "time", "file"].includes(activeEl.type)) {
            return;
          }
          if (!e.shiftKey) {
            e.preventDefault();
            handleNext();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, handleNext, templateId]);

  const progressPercent =
    totalQuestions > 0 ? Math.round(((currentIndex + 1) / totalQuestions) * 100) : 0;
  const formData = watch();

  const renderSubmitError = () =>
    submitError ? (
      <ThemedSubmitError
        error={submitError}
        onDismiss={onDismissError}
        className="mb-4"
      />
    ) : null;

  const getDisplayValueForReview = useCallback((field: FormField) => {
    const val = formData[field.id];
    const hasAnswer =
      val !== undefined &&
      val !== null &&
      val !== "" &&
      (!Array.isArray(val) || val.length > 0);

    if (!hasAnswer) {
      return { displayVal: "Not answered", hasAnswer: false };
    }

    if (field.type === "PASSWORD") {
      return { displayVal: "••••••••", hasAnswer: true };
    }

    if (field.type === "FILE_UPLOAD") {
      try {
        if (typeof val === "string" && (val.startsWith("{") || val.startsWith("["))) {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) {
            const names = parsed.map((p) => p.fileName || "Attached file").filter(Boolean);
            return { displayVal: names.join(", ") || `${parsed.length} files attached`, hasAnswer: true };
          }
          if (parsed && typeof parsed === "object") {
            return { displayVal: parsed.fileName || "1 file attached", hasAnswer: true };
          }
        } else if (Array.isArray(val)) {
          const names = val.map((p) => p?.fileName || "Attached file").filter(Boolean);
          return { displayVal: names.join(", ") || `${val.length} files attached`, hasAnswer: true };
        }
      } catch {
        // ignore malformed file JSON
      }
      return { displayVal: "File attached", hasAnswer: true };
    }

    const displayVal = Array.isArray(val)
      ? val.join(", ")
      : typeof val === "boolean"
      ? val ? "Yes / Checked" : "No / Unchecked"
      : String(val);

    return { displayVal, hasAnswer: true };
  }, [formData]);

  // Resolve dedicated conversational theme component from registry
  const ThemeComponent = getConversationalTheme(templateId);

  const customOnSubmit = useCallback(
    (data: Record<string, unknown>) => {
      return props.onSubmit(data, {
        historyStack,
        currentFieldId: currentField?.id,
      });
    },
    [props, historyStack, currentField]
  );

  return (
    <ThemeComponent
      {...props}
      onSubmit={customOnSubmit}
      sortedFields={sortedFields}
      currentField={currentField}
      currentIndex={currentIndex}
      totalQuestions={totalQuestions}
      progressPercent={progressPercent}
      estimatedTime={estimatedTime}
      step={step}
      setStep={setStep}
      setCurrentIndex={customSetCurrentIndex}
      handleNext={handleNext}
      handlePrev={handlePrev}
      renderSubmitError={renderSubmitError}
      getDisplayValueForReview={getDisplayValueForReview}
    />
  );
}
