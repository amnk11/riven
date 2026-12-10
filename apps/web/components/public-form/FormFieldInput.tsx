"use client";

import React, { useState } from "react";
import { useWatch } from "react-hook-form";
import type {
  FieldValues,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  Control,
  FieldErrors,
  RegisterOptions,
} from "react-hook-form";
import {
  Type,
  AlignLeft,
  Mail,
  Hash,
  Phone,
  Globe,
  Calendar,
  List,
  CheckSquare,
  Star as StarIcon,
  UploadCloud,
  Check,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Field, FieldLabel, FieldDescription, FieldError } from "~/components/ui/field";
import { ImageKitUploader } from "~/components/public-form/ImageKitUploader";
import { useFormTheme, type ComputedTheme } from "~/components/public-form/FormThemeContext";
import {
  SketchCheckboxFrame,
  SketchInputFrame,
  SketchCardFrame,
} from "~/components/public-form/SketchPrimitives";
import {
  NeoCheckboxFrame,
  NeoInputFrame,
  NeoChoiceCard,
} from "~/components/public-form/NeoBrutalistPrimitives";
import type { FormField, FieldType } from "~/components/public-form/types";

function getTemplateFieldStyles(templateId: string, isSelected: boolean, t: ComputedTheme) {
  switch (templateId) {
    case "neo-brutalist":
      return {
        inputClass:
          "rounded-none border-[2.5px] border-black bg-white text-black text-base sm:text-sm font-mono font-semibold h-13 px-4 placeholder:text-zinc-500 focus:outline-none focus:ring-0 focus:shadow-[4px_4px_0px_0px_#FFDC58] shadow-[3px_3px_0px_0px_#000000] transition-all [color-scheme:light]",
        inputStyle: {
          backgroundColor: "#ffffff",
          borderColor: "#000000",
          color: "#000000",
        },
        cardClass:
          "rounded-none border-[2px] border-black bg-white text-black font-bold text-sm transition-all active:translate-x-1 active:translate-y-1 select-none cursor-pointer",
        cardStyle: {
          backgroundColor: isSelected ? "#FFDC58" : "#ffffff",
          borderColor: "#000000",
          color: "#000000",
          boxShadow: isSelected ? "2px 2px 0px 0px #000000" : "3px 3px 0px 0px #000000",
          transform: isSelected ? "translate(1px, 1px)" : undefined,
        },
        badgeClass:
          "rounded-none border-2 border-black font-mono font-black text-xs flex items-center justify-center transition-colors",
        badgeStyle: {
          backgroundColor: isSelected ? "#000000" : "#FFDC58",
          color: isSelected ? "#ffffff" : "#000000",
          borderColor: "#000000",
        },
      };

    case "corporate":
      return {
        inputClass:
          "rounded-lg border shadow-sm text-[15px] font-medium h-12 px-4 focus:outline-none focus:ring-2 focus:ring-offset-1 transition-all font-sans placeholder:opacity-50",
        inputStyle: {
          backgroundColor: t.inputBg,
          borderColor: t.borderColor,
          color: t.textColor,
        },
        cardClass:
          "rounded-lg border shadow-sm hover:shadow transition-all duration-200 font-semibold text-[15px] active:scale-[0.99] cursor-pointer select-none",
        cardStyle: {
          backgroundColor: isSelected ? `${t.primaryColor}10` : t.inputBg,
          borderColor: isSelected ? t.primaryColor : t.borderColor,
          color: isSelected ? t.primaryColor : t.textColor,
        },
        badgeClass:
          "rounded-md border font-bold text-xs flex items-center justify-center transition-colors shadow-sm",
        badgeStyle: {
          backgroundColor: isSelected ? t.primaryColor : t.surfaceBg,
          borderColor: isSelected ? t.primaryColor : t.borderColor,
          color: isSelected ? t.primaryForeground : t.mutedTextColor,
        },
      };

    case "dark-command":
      return {
        inputClass:
          "rounded-xl border border-zinc-800 bg-black text-white font-mono text-sm placeholder:text-zinc-600 focus:border-[#22c55e] focus:ring-1 focus:ring-[#22c55e]/40 transition-all [color-scheme:dark]",
        inputStyle: {
          color: "#ffffff",
          caretColor: "#22c55e",
        },
        cardClass:
          "rounded-xl border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 hover:border-[#22c55e]/60 text-zinc-200 font-mono text-sm transition-all active:scale-[0.99] cursor-pointer select-none",
        cardStyle: {
          backgroundColor: isSelected ? "rgba(34, 197, 94, 0.12)" : "#09090b",
          borderColor: isSelected ? "#22c55e" : "#27272a",
          color: isSelected ? "#22c55e" : "#ffffff",
          boxShadow: isSelected ? "0 0 15px rgba(34, 197, 94, 0.2)" : undefined,
        },
        badgeClass:
          "rounded-md bg-zinc-900 border border-zinc-800 font-mono text-xs font-bold flex items-center justify-center transition-colors",
        badgeStyle: {
          backgroundColor: isSelected ? "#22c55e" : "#18181b",
          color: isSelected ? "#000000" : "#eab308",
          borderColor: isSelected ? "#22c55e" : "#27272a",
        },
      };

    case "typeform-modern":
      return {
        inputClass:
          "rounded-2xl border bg-white dark:bg-zinc-900 text-base sm:text-lg h-13 sm:h-14 px-4 focus:outline-none focus:ring-2 transition-all font-sans shadow-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
        inputStyle: {
          backgroundColor: t.isDark ? "rgba(255, 255, 255, 0.05)" : "#ffffff",
          borderColor: isSelected ? t.primaryColor : t.borderColor,
          color: t.textColor,
        },
        cardClass:
          "rounded-2xl border bg-white dark:bg-zinc-900 font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99]",
        cardStyle: {
          backgroundColor: isSelected
            ? `${t.primaryColor}14`
            : t.isDark
              ? "rgba(255, 255, 255, 0.04)"
              : "#ffffff",
          borderColor: isSelected ? t.primaryColor : t.borderColor,
          color: isSelected ? t.primaryColor : t.textColor,
          boxShadow: isSelected ? `0 8px 24px -4px ${t.primaryColor}30` : undefined,
        },
        badgeClass:
          "rounded-xl font-bold flex items-center justify-center transition-all duration-200 border",
        badgeStyle: {
          backgroundColor: isSelected ? t.primaryColor : t.inputBg,
          color: isSelected ? t.primaryForeground : t.mutedTextColor,
          borderColor: isSelected ? t.primaryColor : t.borderColor,
        },
      };

    case "sketch":
      return {
        inputClass:
          "w-full px-3.5 sm:px-4 py-2.5 sm:py-3 bg-transparent text-[#1C1917] text-sm sm:text-base focus:outline-none placeholder:text-[#8C857B]",
        inputStyle: {},
        cardClass: "transition-all",
        cardStyle: {},
        badgeClass: "",
        badgeStyle: {},
      };

    case "minimal-float":
      return {
        inputClass:
          "rounded-xl border bg-white/40 dark:bg-black/20 text-base sm:text-[17px] h-12 sm:h-14 px-4 sm:px-5 focus:outline-none focus:ring-4 transition-all font-sans shadow-sm backdrop-blur-md placeholder:opacity-50",
        inputStyle: {
          backgroundColor: t.isDark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.5)",
          borderColor: isSelected ? t.primaryColor : (t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"),
          color: t.textColor,
          boxShadow: isSelected ? `0 0 0 4px ${t.primaryColor}20` : undefined,
        },
        cardClass:
          "rounded-xl border backdrop-blur-md font-medium transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-sm hover:shadow-md",
        cardStyle: {
          backgroundColor: isSelected
            ? `${t.primaryColor}15`
            : t.isDark
              ? "rgba(255,255,255,0.04)"
              : "rgba(255,255,255,0.6)",
          borderColor: isSelected ? t.primaryColor : (t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"),
          color: isSelected ? t.primaryColor : t.textColor,
        },
        badgeClass:
          "rounded-lg font-bold flex items-center justify-center transition-all duration-300",
        badgeStyle: {
          backgroundColor: isSelected ? t.primaryColor : (t.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"),
          color: isSelected ? t.primaryForeground : t.mutedTextColor,
        },
      };

    case "classic-japanese":
      return {
        inputClass:
          "rounded-[11px] border border-[#E3DCD1] bg-[rgba(247,240,229,0.4)] text-[#2C2A29] text-base h-[52px] px-4 focus:outline-none focus:border-[#A3433C] focus:ring-1 focus:ring-[#A3433C]/20 transition-all font-sans placeholder:text-[#A09A93] shadow-none",
        inputStyle: {},
        cardClass:
          "rounded-[11px] border border-[#E3DCD1] bg-[rgba(247,240,229,0.4)] font-sans font-medium transition-all duration-300 hover:border-[#A3433C]/40 hover:bg-[rgba(247,240,229,0.7)] active:scale-[0.99] cursor-pointer shadow-none",
        cardStyle: {
          backgroundColor: isSelected ? "rgba(163, 67, 60, 0.06)" : "rgba(247, 240, 229, 0.4)",
          borderColor: isSelected ? "#A3433C" : "#E3DCD1",
          color: "#2C2A29",
        },
        badgeClass:
          "rounded border border-[#E3DCD1] bg-[rgba(247,240,229,0.8)] font-sans text-xs font-semibold flex items-center justify-center transition-colors text-[#6D6864]",
        badgeStyle: {
          backgroundColor: isSelected ? "#A3433C" : "rgba(247,240,229,0.8)",
          color: isSelected ? "#ffffff" : "#6D6864",
          borderColor: isSelected ? "#A3433C" : "#E3DCD1",
        },
      };

    default:
      return {
        inputClass:
          "rounded-xl border bg-white dark:bg-zinc-900 text-sm h-11 px-3.5 focus:outline-none focus:ring-2 transition-all font-sans shadow-xs placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
        inputStyle: {
          backgroundColor: t.isDark ? "rgba(255, 255, 255, 0.05)" : "#ffffff",
          borderColor: t.borderColor,
          color: t.textColor,
        },
        cardClass:
          "rounded-xl border bg-white dark:bg-zinc-900 font-medium transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.99]",
        cardStyle: {
          backgroundColor: isSelected
            ? `${t.primaryColor}12`
            : t.isDark
              ? "rgba(255, 255, 255, 0.04)"
              : "#ffffff",
          borderColor: isSelected ? t.primaryColor : t.borderColor,
          color: isSelected ? t.primaryColor : t.textColor,
          boxShadow: isSelected ? `0 0 0 1px ${t.primaryColor}` : undefined,
        },
        badgeClass:
          "rounded-lg font-bold flex items-center justify-center transition-colors border",
        badgeStyle: {
          backgroundColor: isSelected ? t.primaryColor : t.inputBg,
          color: isSelected ? t.primaryForeground : t.mutedTextColor,
          borderColor: isSelected ? t.primaryColor : t.borderColor,
        },
      };
  }
}

interface FormFieldInputComponentProps {
  field: FormField;
  register: UseFormRegister<FieldValues>;
  setValue: UseFormSetValue<FieldValues>;
  watch: UseFormWatch<FieldValues>;
  control?: Control<FieldValues>;
  errors: FieldErrors<FieldValues>;
  variant?: "classic" | "conversational";
  stepIndex?: number;
  totalSteps?: number;
}

export function FormFieldInputComponent({
  field,
  register,
  setValue,
  watch,
  control,
  errors,
  variant = "classic",
}: FormFieldInputComponentProps) {
  const t = useFormTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const isConversational = variant === "conversational";
  const templateId = t.templateId || "modern-minimal";

  const error = errors[field.id];
  const watchedValue = useWatch({
    control,
    name: field.id,
  });
  const currentFieldValue = watchedValue !== undefined ? watchedValue : watch(field.id);
  const defaultStyles = getTemplateFieldStyles(templateId, false, t);

  const inputType: Record<
    Exclude<
      FieldType,
      | "YES_NO"
      | "LONG_TEXT"
      | "CHECKBOX"
      | "SINGLE_SELECT"
      | "MULTI_SELECT"
      | "RATING"
      | "FILE_UPLOAD"
      | "PASSWORD"
    >,
    string
  > = {
    SHORT_TEXT: "text",
    EMAIL: "email",
    NUMBER: "number",
    PHONE: "tel",
    URL: "url",
    DATE: "date",
    TIME: "time",
    TEXT: "text",
  };

  const icons: Record<
    string,
    React.ComponentType<{ className?: string; style?: React.CSSProperties; strokeWidth?: number }>
  > = {
    SHORT_TEXT: Type,
    LONG_TEXT: AlignLeft,
    EMAIL: Mail,
    NUMBER: Hash,
    PHONE: Phone,
    URL: Globe,
    DATE: Calendar,
    TIME: Calendar,
    SINGLE_SELECT: List,
    MULTI_SELECT: CheckSquare,
    RATING: StarIcon,
    FILE_UPLOAD: UploadCloud,
    YES_NO: CheckSquare,
    PASSWORD: Lock,
    TEXT: Type,
  };

  const IconComponent = icons[field.type];

  const rules: RegisterOptions<FieldValues> = {};
  if (field.isRequired) {
    rules.required = `${field.label} is required`;
  }
  if (field.type === "EMAIL") {
    rules.pattern = {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: "Please enter a valid email address",
    };
  }
  if (field.type === "URL") {
    rules.pattern = {
      value: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/i,
      message: "Please enter a valid URL (e.g. https://example.com or example.com)",
    };
  }

  // Create a register object for custom fields so we can attach its ref to the DOM.
  // This allows react-hook-form to auto-scroll and focus the element on validation errors.
  const customFieldRegister = [
    "CHECKBOX",
    "YES_NO",
    "SINGLE_SELECT",
    "MULTI_SELECT",
    "RATING",
    "FILE_UPLOAD",
  ].includes(field.type)
    ? register(field.id, {
        validate: (val) => {
          if (!field.isRequired) return true;
          if (field.type === "CHECKBOX") {
            return val === true || `${field.label} is required`;
          }
          if (field.type === "MULTI_SELECT") {
            const list = Array.isArray(val)
              ? val
              : typeof val === "string" && val && val !== "[]"
                ? [val]
                : [];
            return list.length > 0 || `${field.label} is required`;
          }
          if (field.type === "RATING") {
            return (
              (val !== undefined && val !== null && Number(val) > 0) || `${field.label} is required`
            );
          }
          return (
            (val !== undefined && val !== null && String(val).trim() !== "") ||
            `${field.label} is required`
          );
        },
      })
    : null;

  const renderLabel = () => {
    if (isConversational) {
      return null;
    }

    if (templateId === "sketch") {
      return (
        <div className="mb-1.5">
          <FieldLabel
            htmlFor={field.id}
            className="text-sm sm:text-base font-medium text-[#1C1917] flex items-center gap-1"
          >
            <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
            {field.isRequired && (
              <>
                <span className="text-red-600 font-bold" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </FieldLabel>
        </div>
      );
    }

    if (templateId === "classic-japanese") {
      return (
        <div className="mb-2">
          <FieldLabel
            htmlFor={field.id}
            className="text-base sm:text-lg font-medium text-[#2C2A29] flex items-center gap-1.5 font-serif tracking-wide"
          >
            <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
            {field.isRequired && (
              <>
                <span className="text-[#A3433C] font-bold" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </FieldLabel>
        </div>
      );
    }

    if (templateId === "neo-brutalist") {
      return (
        <div className="mb-2 font-mono">
          <FieldLabel
            htmlFor={field.id}
            className="text-xs sm:text-sm font-mono font-black uppercase tracking-widest text-black flex items-center gap-2"
          >
            <span className="size-2 bg-black inline-block" />
            <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
            {field.isRequired && (
              <>
                <span className="text-red-600 font-black text-sm" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </FieldLabel>
        </div>
      );
    }

    if (templateId === "dark-command") {
      return (
        <div className="mb-1.5 font-mono">
          <FieldLabel
            htmlFor={field.id}
            className="text-xs sm:text-sm font-bold tracking-tight text-white flex items-center gap-1.5 font-mono"
          >
            <span className="text-[#05CE91] font-bold select-none">&gt;</span>
            <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
            {field.isRequired && (
              <>
                <span className="text-rose-400 font-bold" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </FieldLabel>
        </div>
      );
    }

    if (templateId === "corporate") {
      return (
        <div className="mb-1.5 font-sans">
          <FieldLabel
            htmlFor={field.id}
            className="text-[13px] sm:text-[14px] font-semibold tracking-tight flex items-center gap-1 opacity-90"
            style={{ color: t.textColor }}
          >
            <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
            {field.isRequired && (
              <>
                <span
                  style={{ color: t.primaryColor }}
                  className="font-bold"
                  aria-hidden="true"
                >
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </FieldLabel>
        </div>
      );
    }

    if (templateId === "typeform-modern") {
      return (
        <div className="mb-2">
          <FieldLabel
            htmlFor={field.id}
            className="text-lg sm:text-xl font-bold tracking-tight flex items-center gap-1.5"
            style={{ color: t.textColor }}
          >
            <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
            {field.isRequired && (
              <>
                <span className="text-rose-500 font-bold text-lg" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            )}
          </FieldLabel>
        </div>
      );
    }

    // Default / Minimal Float / Modern Minimal
    return (
      <div className="mb-1.5">
        <FieldLabel
          htmlFor={field.id}
          className="flex items-center gap-1.5 flex-wrap tracking-tight text-sm sm:text-[0.9375rem] font-semibold leading-normal"
          style={{ color: t.textColor }}
        >
          <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
          {field.isRequired && (
            <>
              <span className="text-rose-500 font-bold text-sm" aria-hidden="true">
                *
              </span>
              <span className="sr-only"> (required)</span>
            </>
          )}
        </FieldLabel>
      </div>
    );
  };

  const renderDescription = () => {
    if (isConversational) {
      return null;
    }

    if (!field.description) return null;

    if (templateId === "neo-brutalist") {
      return (
        <FieldDescription
          id={`${field.id}-desc`}
          className="text-xs font-mono text-zinc-700 leading-relaxed mb-2"
        >
          {"// "}
          {field.description}
        </FieldDescription>
      );
    }

    if (templateId === "sketch") {
      return (
        <FieldDescription
          id={`${field.id}-desc`}
          className="text-xs sm:text-sm text-[#57534E] leading-relaxed mb-1.5 font-normal"
        >
          {field.description}
        </FieldDescription>
      );
    }

    if (templateId === "classic-japanese") {
      return (
        <FieldDescription
          id={`${field.id}-desc`}
          className="text-sm text-[#6D6864] leading-relaxed mb-2 font-sans"
        >
          {field.description}
        </FieldDescription>
      );
    }

    if (templateId === "corporate") {
      return (
        <FieldDescription
          id={`${field.id}-desc`}
          className="text-[12px] sm:text-[13px] leading-relaxed mb-2.5 opacity-70 font-medium"
          style={{ color: t.mutedTextColor || t.textColor }}
        >
          {field.description}
        </FieldDescription>
      );
    }

    return (
      <FieldDescription
        id={`${field.id}-desc`}
        className="text-xs leading-relaxed mb-2 opacity-80"
        style={{ color: t.mutedTextColor }}
      >
        {field.description}
      </FieldDescription>
    );
  };

  const renderError = () => (
    <>
      {customFieldRegister && (
        <div
          ref={customFieldRegister.ref}
          tabIndex={-1}
          className="absolute w-0 h-0 opacity-0 pointer-events-none"
          aria-hidden="true"
        />
      )}
      {error ? (
        <FieldError
          id={`${field.id}-error`}
          className={`text-xs font-semibold mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1 duration-150 ${
            templateId === "neo-brutalist"
              ? "text-red-700 font-mono font-black px-2.5 py-1 rounded-none border-2 border-black bg-red-100 shadow-[2px_2px_0px_0px_#000000]"
              : templateId === "classic-japanese"
                ? "text-[#A3433C] font-sans"
                : "text-rose-500"
          }`}
        >
          <AlertCircle className="size-3.5 shrink-0 stroke-[2.5]" />
          <span>{error.message as string}</span>
        </FieldError>
      ) : null}
    </>
  );

  // 1. CHECKBOX
  if (field.type === "CHECKBOX") {
    const isChecked = Boolean(currentFieldValue);
    const styles = getTemplateFieldStyles(templateId, isChecked, t);

    if (templateId === "neo-brutalist") {
      return (
        <Field data-invalid={!!error} className="w-full">
          <NeoCheckboxFrame
            id={field.id}
            checked={isChecked}
            onChange={(checked) =>
              setValue(field.id, checked, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              })
            }
            label={
              <span className="flex items-center gap-1">
                <span className="wrap-break-word whitespace-pre-wrap">{field.label}</span>
                {field.isRequired && <span className="text-red-600 font-extrabold">*</span>}
              </span>
            }
            description={field.description}
          />
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full">
          <div
            role="checkbox"
            tabIndex={0}
            aria-checked={isChecked}
            aria-labelledby={`${field.id}-label`}
            onClick={() =>
              setValue(field.id, !isChecked, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              })
            }
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setValue(field.id, !isChecked, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true,
                });
              }
            }}
            className="inline-flex items-start gap-3 cursor-pointer select-none group focus:outline-none"
          >
            <div className="pt-0.5">
              <SketchCheckboxFrame
                checked={isChecked}
              />
            </div>
            <div className="space-y-0.5">
              <span
                id={`${field.id}-label`}
                className="text-sm sm:text-base font-medium text-[#1C1917] leading-snug block group-hover:text-black transition-colors"
              >
                {field.label}
                {field.isRequired && <span className="text-red-600 font-bold ml-1">*</span>}
              </span>
              {field.description && (
                <p id={`${field.id}-desc`} className="text-xs text-[#57534E] leading-relaxed">
                  {field.description}
                </p>
              )}
            </div>
          </div>
          {renderError()}
        </Field>
      );
    }

    return (
      <Field data-invalid={!!error} className="w-full">
        <div
          role="checkbox"
          tabIndex={0}
          aria-checked={isChecked}
          aria-labelledby={`${field.id}-label`}
          onClick={() =>
            setValue(field.id, !isChecked, {
              shouldValidate: true,
              shouldDirty: true,
              shouldTouch: true,
            })
          }
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setValue(field.id, !isChecked, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });
            }
          }}
          className={`flex items-start gap-3.5 cursor-pointer select-none p-3.5 sm:p-4 border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${styles.cardClass}`}
          style={styles.cardStyle}
        >
          <div className="pt-0.5">
            <div
              className={`size-4.5 rounded-lg border flex items-center justify-center transition-colors ${
                isChecked ? "text-primary-foreground" : ""
              }`}
              style={{
                backgroundColor: isChecked
                  ? styles.badgeStyle?.backgroundColor || t.primaryColor
                  : t.isDark
                    ? "#1e293b"
                    : "#ffffff",
                borderColor: isChecked
                  ? styles.badgeStyle?.borderColor || t.primaryColor
                  : t.isDark
                    ? "#475569"
                    : t.borderColor || "#cbd5e1",
              }}
            >
              {isChecked && (
                <Check
                  className="size-3.5 text-white stroke-3"
                  style={{ color: styles.badgeStyle?.color || "#ffffff" }}
                />
              )}
            </div>
          </div>
          <div className="space-y-1">
            <span
              id={`${field.id}-label`}
              className="text-sm sm:text-base font-semibold leading-snug block"
              style={{ color: t.textColor }}
            >
              {field.label}
              {field.isRequired && (
                <span className="text-rose-500 font-bold ml-1" aria-hidden="true">
                  *
                </span>
              )}
            </span>
            {field.description && (
              <p
                id={`${field.id}-desc`}
                className="text-xs leading-relaxed opacity-80"
                style={{ color: t.mutedTextColor }}
              >
                {field.description}
              </p>
            )}
          </div>
        </div>
        {renderError()}
      </Field>
    );
  }

  // 2. LONG_TEXT
  if (field.type === "LONG_TEXT") {
    if (templateId === "neo-brutalist") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div className="w-full rounded-none border-[2.5px] border-black bg-white focus-within:shadow-[4px_4px_0px_0px_#FFDC58] transition-all">
            <textarea
              id={field.id}
              rows={isConversational ? 4 : 4}
              placeholder={field.placeholder ?? "Type your answer here..."}
              aria-invalid={!!error}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className="w-full p-4 bg-transparent text-black font-mono text-sm sm:text-base focus:outline-none placeholder:text-zinc-500 resize-y min-h-30"
              {...register(field.id, rules)}
            />
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <SketchInputFrame>
            <textarea
              id={field.id}
              rows={4}
              placeholder={field.placeholder ?? "Write your message..."}
              aria-invalid={!!error}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className="w-full p-3.5 sm:p-4 bg-transparent text-[#1C1917] text-sm sm:text-base focus:outline-none placeholder:text-[#8C857B] resize-y min-h-28 font-normal"
              {...register(field.id, rules)}
            />
          </SketchInputFrame>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "classic-japanese") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div className="relative flex items-stretch">
            {IconComponent && (
              <div className="absolute left-0 top-0 bottom-0 w-12 flex items-start justify-center pt-4.5 border-r border-[#E3DCD1] bg-transparent rounded-l-[11px] z-10 pointer-events-none">
                <IconComponent className="size-4.5 text-[#A09A93]" strokeWidth={1.5} />
              </div>
            )}
            <textarea
              id={field.id}
              rows={isConversational ? 6 : 5}
              placeholder={field.placeholder ?? "Tell us a bit more..."}
              aria-invalid={!!error}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className={`w-full p-4 resize-y min-h-35 ${defaultStyles.inputClass} ${IconComponent ? "!pl-13" : ""}`}
              style={{ ...defaultStyles.inputStyle, colorScheme: "light" }}
              {...register(field.id, rules)}
            />
          </div>
          {renderError()}
        </Field>
      );
    }

    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <Textarea
          id={field.id}
          rows={isConversational ? 5 : 4}
          placeholder={field.placeholder ?? "Type your detailed answer here..."}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
          }
          className={`w-full p-4 text-sm sm:text-base resize-y transition-all ${defaultStyles.inputClass} ${
            isConversational ? "min-h-35" : "min-h-25"
          }`}
          style={{
            ...defaultStyles.inputStyle,
            colorScheme: t.isDark ? "dark" : "light",
          }}
          {...register(field.id, rules)}
        />
        {renderError()}
      </Field>
    );
  }

  // 3. YES_NO
  if (field.type === "YES_NO") {
    const selected = currentFieldValue;

    if (templateId === "neo-brutalist") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className="grid grid-cols-2 gap-3 sm:gap-4 mt-2 font-sans"
          >
            {[
              { label: "Yes", badge: "Y" },
              { label: "No", badge: "N" },
            ].map(({ label: opt, badge }) => {
              const isSelected = selected === opt;
              return (
                <NeoChoiceCard
                  key={opt}
                  isSelected={isSelected}
                  badge={badge}
                  onClick={() =>
                    setValue(field.id, opt, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  className="p-4 sm:p-5"
                >
                  <span className="text-base sm:text-lg font-extrabold text-black">{opt}</span>
                </NeoChoiceCard>
              );
            })}
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className="grid grid-cols-2 gap-3 sm:gap-4 mt-2"
          >
            {[
              { label: "Yes", badge: "Y" },
              { label: "No", badge: "N" },
            ].map(({ label: opt, badge }) => {
              const isSelected = selected === opt;
              return (
                <SketchCardFrame
                  key={opt}
                  role="radio"
                  isSelected={isSelected}
                  tabIndex={0}
                  onClick={() =>
                    setValue(field.id, opt, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      setValue(field.id, opt, {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      });
                    }
                  }}
                  className="p-3.5 sm:p-4.5 flex items-center justify-between gap-3 min-h-[58px] sm:min-h-[64px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`size-7.5 sm:size-8 rounded-full border-[1.6px] font-bold text-xs sm:text-sm shrink-0 flex items-center justify-center transition-all duration-200 ${
                        isSelected
                          ? "border-[#1C1917] bg-[#1C1917] text-white shadow-[1px_1px_0px_rgba(36,32,29,0.15)]"
                          : "border-[#24201D]/40 bg-[#F4EFE6] text-[#57534E]"
                      }`}
                      style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive, sans-serif" }}
                    >
                      {badge}
                    </span>
                    <span
                      className="text-base sm:text-lg font-bold text-[#1C1917] tracking-tight"
                      style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive, sans-serif" }}
                    >
                      {opt}
                    </span>
                  </div>

                  <div className="shrink-0 flex items-center justify-center">
                    {isSelected ? (
                      <div className="size-6 rounded-full bg-[#1C1917] text-white flex items-center justify-center animate-in zoom-in-75 duration-150 shadow-[1px_1px_0px_rgba(36,32,29,0.2)]">
                        <Check className="size-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="size-5 rounded-full border border-dashed border-[#24201D]/25" />
                    )}
                  </div>
                </SketchCardFrame>
              );
            })}
          </div>
          {renderError()}
        </Field>
      );
    }

    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div
          role="radiogroup"
          aria-label={field.label}
          aria-describedby={
            error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
          }
          className="grid grid-cols-2 gap-3 sm:gap-4 mt-1"
        >
          {["Yes", "No"].map((opt) => {
            const isSelected = selected === opt;
            const styles = getTemplateFieldStyles(templateId, isSelected, t);

            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() =>
                  setValue(field.id, opt, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  })
                }
                className={`w-full p-4 sm:p-5 flex items-center justify-between border cursor-pointer ${styles.cardClass}`}
                style={styles.cardStyle}
              >
                <div className="flex items-center gap-3">
                  <span className={`size-6 text-xs ${styles.badgeClass}`} style={styles.badgeStyle}>
                    {opt === "Yes" ? "Y" : "N"}
                  </span>
                  <span className="text-base sm:text-lg font-bold tracking-tight">{opt}</span>
                </div>
                {isSelected && (
                  <Check className="size-5 shrink-0 animate-in zoom-in-50 duration-150" />
                )}
              </button>
            );
          })}
        </div>
        {renderError()}
      </Field>
    );
  }

  // 4. SINGLE_SELECT
  if (field.type === "SINGLE_SELECT") {
    const selected = (currentFieldValue ?? "") as string;
    const opts = field.options ?? [];

    if (opts.length > 0 && opts.length <= 6) {
      if (templateId === "neo-brutalist") {
        return (
          <Field data-invalid={!!error} className="w-full">
            {renderLabel()}
            {renderDescription()}
            <div
              role="radiogroup"
              aria-label={field.label}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className={`grid gap-2.5 sm:gap-3.5 mt-2 font-sans ${
                opts.length > 3 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {opts.map((opt, i) => {
                const isSelected = selected === opt;
                return (
                  <NeoChoiceCard
                    key={opt}
                    isSelected={isSelected}
                    badge={String.fromCharCode(65 + i)}
                    onClick={() =>
                      setValue(field.id, opt, {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      })
                    }
                    className="p-3.5 sm:p-4"
                  >
                    <span className="text-sm sm:text-base font-extrabold text-black wrap-break-word whitespace-normal">
                      {opt}
                    </span>
                  </NeoChoiceCard>
                );
              })}
            </div>
            {renderError()}
          </Field>
        );
      }

      if (templateId === "sketch") {
        return (
          <Field data-invalid={!!error} className="w-full">
            {renderLabel()}
            {renderDescription()}
            <div
              role="radiogroup"
              aria-label={field.label}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className={`grid gap-2.5 sm:gap-3 mt-2 ${
                opts.length > 3 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {opts.map((opt, i) => {
                const isSelected = selected === opt;
                return (
                  <SketchCardFrame
                    key={opt}
                    role="radio"
                    isSelected={isSelected}
                    tabIndex={0}
                    onClick={() =>
                      setValue(field.id, opt, {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === " " || e.key === "Enter") {
                        e.preventDefault();
                        setValue(field.id, opt, {
                          shouldValidate: true,
                          shouldDirty: true,
                          shouldTouch: true,
                        });
                      }
                    }}
                    className="p-3 sm:p-3.5 flex items-center justify-between gap-3 min-h-[52px]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className={`size-7 sm:size-7.5 rounded-full border-[1.6px] font-bold text-xs sm:text-sm flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isSelected
                            ? "border-[#1C1917] bg-[#1C1917] text-white shadow-[1px_1px_0px_rgba(36,32,29,0.15)]"
                            : "border-[#24201D]/40 bg-[#F4EFE6] text-[#57534E]"
                        }`}
                        style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive, sans-serif" }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-[#1C1917] wrap-break-word whitespace-normal leading-snug">
                        {opt}
                      </span>
                    </div>

                    <div className="shrink-0 flex items-center justify-center">
                      {isSelected ? (
                        <div className="size-5.5 rounded-full bg-[#1C1917] text-white flex items-center justify-center animate-in zoom-in-75 duration-150 shadow-[1px_1px_0px_rgba(36,32,29,0.2)]">
                          <Check className="size-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="size-5 rounded-full border border-dashed border-[#24201D]/25" />
                      )}
                    </div>
                  </SketchCardFrame>
                );
              })}
            </div>
            {renderError()}
          </Field>
        );
      }

      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className={`grid gap-2.5 sm:gap-3 mt-1.5 ${
              opts.length > 3 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {opts.map((opt, i) => {
              const isSelected = selected === opt;
              const styles = getTemplateFieldStyles(templateId, isSelected, t);

              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() =>
                    setValue(field.id, opt, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  className={`w-full p-3.5 sm:p-4 flex items-center justify-between border text-left cursor-pointer ${styles.cardClass}`}
                  style={styles.cardStyle}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`size-6 text-xs ${styles.badgeClass}`}
                      style={styles.badgeStyle}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm sm:text-base font-semibold wrap-break-word whitespace-normal">
                      {opt}
                    </span>
                  </div>
                  {isSelected && (
                    <Check className="size-4.5 shrink-0 animate-in zoom-in-50 duration-150" />
                  )}
                </button>
              );
            })}
          </div>
          {renderError()}
        </Field>
      );
    }

    // Dropdown select
    if (templateId === "classic-japanese") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div className="relative flex items-stretch">
            {IconComponent && (
              <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center border-r border-[#E3DCD1] bg-transparent rounded-l-[11px] z-10 pointer-events-none">
                <IconComponent className="size-4.5 text-[#A09A93]" strokeWidth={1.5} />
              </div>
            )}
            <select
              id={field.id}
              value={selected}
              onChange={(e) =>
                setValue(field.id, e.target.value, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true,
                })
              }
              aria-invalid={!!error}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className={`w-full appearance-none ${defaultStyles.inputClass} ${IconComponent ? "pl-13" : ""} pr-10`}
              style={{ ...defaultStyles.inputStyle, colorScheme: "light" }}
            >
              <option value="" disabled className="text-[#A09A93]">
                {field.placeholder ?? "Select an option"}
              </option>
              {opts.map((opt) => (
                <option
                  key={opt}
                  value={opt}
                  className="bg-[rgba(247,240,229,1)] text-[#2C2A29] py-1 font-sans"
                >
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4.5 pointer-events-none text-[#6D6864]" />
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full font-sans">
          {renderLabel()}
          {renderDescription()}
          <SketchInputFrame strokeColor={t.borderColor || "#2b2927"} className="bg-white">
            <div className="relative">
              <select
                id={field.id}
                value={selected}
                onChange={(e) =>
                  setValue(field.id, e.target.value, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  })
                }
                aria-invalid={!!error}
                aria-describedby={
                  error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
                }
                className={`w-full appearance-none bg-transparent focus:outline-none cursor-pointer font-medium ${
                  isConversational
                    ? "h-13 sm:h-14 text-base sm:text-lg px-4 pr-10"
                    : "h-11 text-base sm:text-sm px-3.5 pr-9"
                }`}
                style={{
                  color: t.textColor || "#1c1917",
                  fontFamily: t.fontFamily,
                }}
              >
                <option value="" disabled className="text-muted-foreground">
                  {field.placeholder ?? "Select an option..."}
                </option>
                {opts.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#fffdf5] text-[#1c1917] py-1">
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 pointer-events-none opacity-75"
                style={{ color: t.borderColor || "#2b2927" }}
              />
            </div>
          </SketchInputFrame>
          {renderError()}
        </Field>
      );
    }

    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div className="relative">
          <select
            id={field.id}
            value={selected}
            onChange={(e) =>
              setValue(field.id, e.target.value, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              })
            }
            aria-invalid={!!error}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className={`w-full appearance-none ${defaultStyles.inputClass} ${
              isConversational
                ? "h-13 sm:h-14 text-base sm:text-lg px-4 pr-10"
                : "h-11 text-base sm:text-sm px-3.5 pr-9"
            }`}
            style={{
              ...defaultStyles.inputStyle,
              colorScheme: t.isDark ? "dark" : "light",
            }}
          >
            <option value="" disabled className="text-muted-foreground">
              {field.placeholder ?? "Select an option..."}
            </option>
            {opts.map((opt) => (
              <option key={opt} value={opt} className="bg-popover text-popover-foreground py-1">
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 pointer-events-none opacity-60"
            style={{ color: t.mutedTextColor }}
          />
        </div>
        {renderError()}
      </Field>
    );
  }

  // 5. MULTI_SELECT
  if (field.type === "MULTI_SELECT") {
    const parseList = (val: unknown): string[] => {
      if (Array.isArray(val)) return val;
      if (typeof val === "string" && val.trim().length > 0) {
        try {
          if (val.startsWith("[")) {
            const parsed = JSON.parse(val);
            if (Array.isArray(parsed)) return parsed;
          }
        } catch {
          // ignore
        }
        return val
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [];
    };

    const selectedList: string[] = parseList(currentFieldValue);
    const opts = field.options ?? [];

    const toggleOption = (opt: string) => {
      const isCurrentlySelected = selectedList.includes(opt);
      const next = isCurrentlySelected
        ? selectedList.filter((x) => x !== opt)
        : [...selectedList, opt];
      setValue(field.id, next, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
    };

    if (templateId === "neo-brutalist") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="group"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className={`grid gap-2.5 sm:gap-3 mt-2 font-sans ${
              opts.length > 4 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {opts.map((opt) => {
              const isSelected = selectedList.includes(opt);
              return (
                <div
                  key={opt}
                  role="checkbox"
                  tabIndex={0}
                  aria-checked={isSelected}
                  aria-label={opt}
                  onClick={() => toggleOption(opt)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggleOption(opt);
                    }
                  }}
                  className={`p-3.5 sm:p-4 rounded-none border-2 border-black flex items-center justify-between gap-3 text-left cursor-pointer transition-all select-none ${
                    isSelected
                      ? "bg-[#FFDC58] translate-x-1 translate-y-1 shadow-[2px_2px_0px_0px_#000000]"
                      : "bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#000000] shadow-[2px_2px_0px_0px_#000000]"
                  }`}
                >
                  <span className="font-bold text-sm sm:text-base text-black wrap-break-word whitespace-normal">
                    {opt}
                  </span>
                  <div
                    className={`size-5 rounded-none border-2 border-black flex items-center justify-center transition-colors shrink-0 ${
                      isSelected ? "bg-black text-white" : "bg-white"
                    }`}
                  >
                    {isSelected && <div className="size-2.5 bg-white" />}
                  </div>
                </div>
              );
            })}
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="group"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className={`grid gap-2.5 sm:gap-3 mt-2 ${
              opts.length > 4 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {opts.map((opt) => {
              const isSelected = selectedList.includes(opt);
              return (
                <SketchCardFrame
                  key={opt}
                  role="checkbox"
                  isSelected={isSelected}
                  tabIndex={0}
                  onClick={() => toggleOption(opt)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggleOption(opt);
                    }
                  }}
                  className="p-3 sm:p-3.5 flex items-center justify-between gap-3 min-h-[52px]"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <SketchCheckboxFrame checked={isSelected} />
                    <span className="text-sm sm:text-base font-medium text-[#1C1917] wrap-break-word whitespace-normal leading-snug">
                      {opt}
                    </span>
                  </div>
                </SketchCardFrame>
              );
            })}
          </div>
          {renderError()}
        </Field>
      );
    }

    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div
          role="group"
          aria-label={field.label}
          aria-describedby={
            error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
          }
          className={`grid gap-2.5 sm:gap-3 mt-1.5 ${
            opts.length > 4 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {opts.map((opt) => {
            const isSelected = selectedList.includes(opt);
            const styles = getTemplateFieldStyles(templateId, isSelected, t);

            return (
              <button
                key={opt}
                type="button"
                role="checkbox"
                aria-checked={isSelected}
                onClick={() => toggleOption(opt)}
                className={`w-full p-3.5 sm:p-4 flex items-center justify-between border text-left cursor-pointer ${styles.cardClass}`}
                style={styles.cardStyle}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`size-5 rounded-md border flex items-center justify-center transition-colors ${
                      isSelected ? "text-primary-foreground" : ""
                    }`}
                    style={{
                      backgroundColor: isSelected
                        ? styles.badgeStyle?.backgroundColor || t.primaryColor
                        : t.isDark
                          ? "#1e293b"
                          : "#ffffff",
                      borderColor: isSelected
                        ? styles.badgeStyle?.borderColor || t.primaryColor
                        : t.isDark
                          ? "#475569"
                          : t.borderColor || "#cbd5e1",
                    }}
                  >
                    {isSelected && (
                      <Check
                        className="size-3.5 text-white stroke-3"
                        style={{ color: styles.badgeStyle?.color || "#ffffff" }}
                      />
                    )}
                  </span>
                  <span className="text-sm sm:text-base font-semibold wrap-break-word whitespace-normal">
                    {opt}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        {renderError()}
      </Field>
    );
  }

  // 6. RATING
  if (field.type === "RATING") {
    const ratingValue = Number(currentFieldValue || 0);
    const activeRating = hoverRating !== null ? hoverRating : ratingValue;

    if (templateId === "neo-brutalist") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2"
            onMouseLeave={() => setHoverRating(null)}
          >
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= activeRating;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={ratingValue === star}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() =>
                      setValue(field.id, star, {
                        shouldValidate: true,
                        shouldDirty: true,
                        shouldTouch: true,
                      })
                    }
                    className={`min-w-11 min-h-11 flex items-center justify-center p-1.5 sm:p-2.5 rounded-none border-[2.5px] border-black transition-all cursor-pointer select-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                      isFilled
                        ? "bg-[#FFDC58] shadow-[2px_2px_0px_0px_#000000] translate-x-0.5 translate-y-0.5"
                        : "bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#000000] shadow-[2px_2px_0px_0px_#000000]"
                    }`}
                  >
                    <StarIcon
                      className={`size-5 sm:size-7 transition-transform duration-150 ${
                        isFilled ? "fill-black text-black" : "fill-none text-black"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            {ratingValue > 0 && (
              <span className="font-black text-xs sm:text-base px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-none border-2 border-black bg-black text-white font-mono shadow-[2px_2px_0px_0px_#FFDC58] shrink-0">
                {ratingValue}/5
              </span>
            )}
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            onMouseLeave={() => setHoverRating(null)}
            className="flex items-center gap-2 mt-2"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = star <= activeRating;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={ratingValue === star}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  onMouseEnter={() => setHoverRating(star)}
                  onClick={() =>
                    setValue(field.id, star, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  className={`min-w-10 min-h-10 sm:min-w-11 sm:min-h-11 flex items-center justify-center rounded-xl border-[1.5px] transition-all duration-150 cursor-pointer ${
                    isFilled
                      ? "border-[#1C1917] bg-[#FFFDF7] shadow-[1px_2px_0px_rgba(36,32,29,0.12)]"
                      : "border-[#24201D]/40 bg-white hover:border-[#1C1917]"
                  }`}
                >
                  <StarIcon
                    className={`size-5 sm:size-6 transition-transform duration-150 ${
                      isFilled ? "fill-[#F59E0B] text-[#D97706]" : "fill-none text-[#78716C]"
                    }`}
                  />
                </button>
              );
            })}
            {ratingValue > 0 && (
              <span className="font-mono font-bold text-sm sm:text-base ml-2 text-[#1C1917]">
                {ratingValue}/5
              </span>
            )}
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "corporate") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className="grid grid-cols-5 gap-2 mt-2 max-w-xs"
          >
            {[1, 2, 3, 4, 5].map((num) => {
              const isSelected = ratingValue === num;
              return (
                <button
                  key={num}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() =>
                    setValue(field.id, num, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  className={`min-h-11 min-w-11 rounded-md border-2 font-bold text-sm transition-all cursor-pointer flex items-center justify-center ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-zinc-500"
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "dark-command") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className="flex items-center gap-2 mt-2 font-mono"
          >
            {[1, 2, 3, 4, 5].map((num) => {
              const isSelected = ratingValue >= num;
              return (
                <button
                  key={num}
                  type="button"
                  role="radio"
                  aria-checked={ratingValue === num}
                  onClick={() =>
                    setValue(field.id, num, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  className={`min-h-11 min-w-11 px-3.5 rounded-xl border text-xs font-bold font-mono transition-all duration-150 cursor-pointer flex items-center justify-center ${
                    isSelected
                      ? "border-[#05CE91] bg-[#05CE91]/20 text-[#05CE91] shadow-[0_0_15px_rgba(5,206,145,0.35)]"
                      : "border-[#1e293b] bg-[#101720] text-slate-400 hover:border-[#05CE91]/60 hover:text-white"
                  }`}
                >
                  [{num}]
                </button>
              );
            })}
            {ratingValue > 0 && (
              <span className="font-mono text-xs text-[#05CE91] font-bold ml-2">
                SCORE: {ratingValue}/5
              </span>
            )}
          </div>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "classic-japanese") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div
            role="radiogroup"
            aria-label={field.label}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            onMouseLeave={() => setHoverRating(null)}
            className="flex items-center gap-2 sm:gap-3 mt-1.5"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = star <= activeRating;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={ratingValue === star}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  onMouseEnter={() => setHoverRating(star)}
                  onClick={() =>
                    setValue(field.id, star, {
                      shouldValidate: true,
                      shouldDirty: true,
                      shouldTouch: true,
                    })
                  }
                  className={`min-w-11 min-h-11 flex items-center justify-center p-2 sm:p-2.5 rounded-[11px] border transition-all duration-300 cursor-pointer shadow-none ${
                    isFilled
                      ? "bg-[rgba(163,67,60,0.06)] border-[#A3433C]"
                      : "bg-[rgba(247,240,229,0.4)] border-[#E3DCD1] hover:bg-[rgba(247,240,229,0.7)] hover:border-[#A3433C]/40"
                  }`}
                >
                  <StarIcon
                    className={`size-6 sm:size-7 transition-all duration-300 ${
                      isFilled ? "fill-[#A3433C] text-[#A3433C]" : "fill-none text-[#A09A93]"
                    }`}
                  />
                </button>
              );
            })}
            {ratingValue > 0 && (
              <span className="font-sans font-medium text-sm sm:text-base ml-2 text-[#2C2A29]">
                {ratingValue} / 5
              </span>
            )}
          </div>
          {renderError()}
        </Field>
      );
    }

    // Default Star Rating
    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div
          role="radiogroup"
          aria-label={field.label}
          aria-describedby={
            error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
          }
          onMouseLeave={() => setHoverRating(null)}
          className="flex items-center gap-2 sm:gap-3 mt-1.5"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= activeRating;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={ratingValue === star}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onMouseEnter={() => setHoverRating(star)}
                onClick={() =>
                  setValue(field.id, star, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  })
                }
                className="min-w-11 min-h-11 flex items-center justify-center p-2 sm:p-2.5 rounded-xl border transition-all duration-150 hover:scale-110 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: isFilled ? `${t.primaryColor}14` : t.inputBg,
                  borderColor: isFilled ? t.primaryColor : t.borderColor,
                }}
              >
                <StarIcon
                  className={`size-6 sm:size-7 transition-all duration-150 ${
                    isFilled
                      ? "fill-amber-400 text-amber-400 drop-shadow-sm"
                      : "fill-none text-muted-foreground/40"
                  }`}
                />
              </button>
            );
          })}
          {ratingValue > 0 && (
            <span
              className="font-bold text-sm sm:text-base ml-2 tracking-tight"
              style={{ color: t.primaryColor }}
            >
              {ratingValue} / 5
            </span>
          )}
        </div>
        {renderError()}
      </Field>
    );
  }

  // 7. FILE_UPLOAD
  if (field.type === "FILE_UPLOAD") {
    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div className="mt-1">
          <ImageKitUploader
            fieldKey={field.id}
            fieldLabel={field.label}
            isRequired={field.isRequired}
            options={field.options}
            value={currentFieldValue || ""}
            onChange={(urls) =>
              setValue(field.id, urls, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              })
            }
            templateId={templateId}
          />
        </div>
        {renderError()}
      </Field>
    );
  }

  // 8. PASSWORD
  if (field.type === "PASSWORD") {
    if (templateId === "neo-brutalist") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <NeoInputFrame
            icon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="w-full h-full flex items-center justify-center text-white hover:text-[#FFDC58] cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="size-5 stroke-[2.5]" />
                ) : (
                  <Eye className="size-5 stroke-[2.5]" />
                )}
              </button>
            }
          >
            <input
              id={field.id}
              type={showPassword ? "text" : "password"}
              placeholder={field.placeholder ?? "Enter password..."}
              aria-invalid={!!error}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className="w-full h-12 sm:h-13 px-4 bg-transparent text-black font-mono text-sm sm:text-base focus:outline-none placeholder:text-zinc-500"
              {...register(field.id, rules)}
            />
          </NeoInputFrame>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "sketch") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <SketchInputFrame>
            <div className="relative flex items-center">
              <input
                id={field.id}
                type={showPassword ? "text" : "password"}
                placeholder={field.placeholder ?? "Enter password..."}
                aria-invalid={!!error}
                aria-describedby={
                  error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
                }
                className="w-full pl-3.5 sm:pl-4 pr-11 py-2.5 sm:py-3 bg-transparent text-[#1C1917] text-sm sm:text-base focus:outline-none placeholder:text-[#8C857B] font-normal"
                {...register(field.id, rules)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1 text-[#78716C] hover:text-[#1C1917] focus:outline-none cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </SketchInputFrame>
          {renderError()}
        </Field>
      );
    }

    if (templateId === "classic-japanese") {
      return (
        <Field data-invalid={!!error} className="w-full">
          {renderLabel()}
          {renderDescription()}
          <div className="relative flex items-center">
            <input
              id={field.id}
              type={showPassword ? "text" : "password"}
              placeholder={field.placeholder ?? "Enter password..."}
              aria-invalid={!!error}
              aria-describedby={
                error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
              }
              className={`w-full pr-12 ${defaultStyles.inputClass}`}
              style={{ ...defaultStyles.inputStyle, colorScheme: "light" }}
              {...register(field.id, rules)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 p-1 text-[#A09A93] hover:text-[#A3433C] focus:outline-none cursor-pointer transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="size-5" strokeWidth={1.5} />
              ) : (
                <Eye className="size-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
          {renderError()}
        </Field>
      );
    }

    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div className="relative flex items-center">
          <Input
            id={field.id}
            type={showPassword ? "text" : "password"}
            placeholder={field.placeholder ?? "Enter your password..."}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className={`w-full pr-11 ${defaultStyles.inputClass} ${
              isConversational
                ? "h-13 sm:h-14 text-base sm:text-lg px-4"
                : "h-11 text-base sm:text-sm px-3.5"
            }`}
            style={{
              ...defaultStyles.inputStyle,
              colorScheme: t.isDark ? "dark" : "light",
            }}
            {...register(field.id, rules)}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 p-1 text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {renderError()}
      </Field>
    );
  }

  // 9. STANDARD TEXT INPUTS (SHORT_TEXT, EMAIL, NUMBER, PHONE, URL, DATE, TIME, TEXT)
  if (templateId === "neo-brutalist") {
    const isDateTime = field.type === "DATE" || field.type === "TIME";
    const handleOpenPicker = () => {
      if (isDateTime) {
        try {
          const el = document.getElementById(field.id) as HTMLInputElement | null;
          el?.showPicker?.();
          el?.focus?.();
        } catch {
          // ignore if picker is unsupported
        }
      }
    };

    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <NeoInputFrame
          icon={
            IconComponent ? (
              <button
                type="button"
                onClick={handleOpenPicker}
                className={`w-full h-full flex items-center justify-center text-white ${
                  isDateTime
                    ? "hover:bg-[#FFDC58] hover:text-black cursor-pointer transition-colors"
                    : ""
                }`}
                aria-label={isDateTime ? `Open ${field.type.toLowerCase()} picker` : undefined}
              >
                <IconComponent className="size-5 stroke-[2.5]" />
              </button>
            ) : undefined
          }
        >
          <input
            id={field.id}
            type={
              inputType[
                field.type as Exclude<
                  FieldType,
                  | "YES_NO"
                  | "LONG_TEXT"
                  | "CHECKBOX"
                  | "SINGLE_SELECT"
                  | "MULTI_SELECT"
                  | "RATING"
                  | "FILE_UPLOAD"
                  | "PASSWORD"
                >
              ] || "text"
            }
            placeholder={field.placeholder ?? undefined}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            onClick={isDateTime ? handleOpenPicker : undefined}
            className={`w-full h-12 sm:h-13 px-4 bg-transparent text-black font-mono text-sm sm:text-base focus:outline-none placeholder:text-zinc-500 ${
              isDateTime ? "cursor-pointer scheme-light" : ""
            }`}
            style={{
              colorScheme: "light",
            }}
            {...register(field.id, rules)}
          />
        </NeoInputFrame>
        {renderError()}
      </Field>
    );
  }

  if (templateId === "sketch") {
    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <SketchInputFrame>
          <input
            id={field.id}
            type={
              inputType[
                field.type as Exclude<
                  FieldType,
                  | "YES_NO"
                  | "LONG_TEXT"
                  | "CHECKBOX"
                  | "SINGLE_SELECT"
                  | "MULTI_SELECT"
                  | "RATING"
                  | "FILE_UPLOAD"
                  | "PASSWORD"
                >
              ] || "text"
            }
            placeholder={field.placeholder ?? (field.type === "EMAIL" ? "you@example.com" : undefined)}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className="w-full h-11 sm:h-12 px-3.5 sm:px-4 bg-transparent text-[#1C1917] text-sm sm:text-base focus:outline-none placeholder:text-[#8C857B] font-normal"
            style={{
              colorScheme: "light",
            }}
            {...register(field.id, rules)}
          />
        </SketchInputFrame>
        {renderError()}
      </Field>
    );
  }

  if (templateId === "classic-japanese") {
    return (
      <Field data-invalid={!!error} className="w-full">
        {renderLabel()}
        {renderDescription()}
        <div className="relative flex items-stretch">
          {IconComponent && (
            <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center border-r border-[#E3DCD1] bg-transparent rounded-l-[11px] z-10 pointer-events-none">
              <IconComponent className="size-4.5 text-[#A09A93]" strokeWidth={1.5} />
            </div>
          )}
          <input
            id={field.id}
            type={
              inputType[
                field.type as Exclude<
                  FieldType,
                  | "YES_NO"
                  | "LONG_TEXT"
                  | "CHECKBOX"
                  | "SINGLE_SELECT"
                  | "MULTI_SELECT"
                  | "RATING"
                  | "FILE_UPLOAD"
                  | "PASSWORD"
                >
              ] || "text"
            }
            placeholder={field.placeholder ?? undefined}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
            }
            className={`w-full ${defaultStyles.inputClass} ${IconComponent ? "!pl-13" : ""}`}
            style={{ ...defaultStyles.inputStyle, colorScheme: "light" }}
            {...register(field.id, rules)}
          />
        </div>
        {renderError()}
      </Field>
    );
  }

  return (
    <Field data-invalid={!!error} className="w-full">
      {renderLabel()}
      {renderDescription()}
      <div className="relative flex items-center">
        {IconComponent && (
          <IconComponent
            className={`absolute pointer-events-none ${isConversational ? "left-4 size-4.5" : "left-3 size-4"}`}
            style={{ color: t.mutedTextColor }}
          />
        )}
        <Input
          id={field.id}
          type={
            inputType[
              field.type as Exclude<
                FieldType,
                | "YES_NO"
                | "LONG_TEXT"
                | "CHECKBOX"
                | "SINGLE_SELECT"
                | "MULTI_SELECT"
                | "RATING"
                | "FILE_UPLOAD"
                | "PASSWORD"
              >
            ] || "text"
          }
          placeholder={field.placeholder ?? undefined}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${field.id}-error` : field.description ? `${field.id}-desc` : undefined
          }
          className={`w-full ${defaultStyles.inputClass} ${
            isConversational
              ? `h-13 sm:h-14 text-base sm:text-lg ${IconComponent ? "!pl-12 !pr-4" : ""}`
              : `h-11 text-base sm:text-sm ${IconComponent ? "!pl-10 !pr-3.5" : ""}`
          }`}
          style={{
            ...defaultStyles.inputStyle,
            colorScheme: t.isDark ? "dark" : "light",
          }}
          {...register(field.id, rules)}
        />
      </div>
      {renderError()}
    </Field>
  );
}

export const FormFieldInput = React.memo(FormFieldInputComponent);
