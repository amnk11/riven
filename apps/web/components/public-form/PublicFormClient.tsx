"use client";

import React, { useRef, useMemo } from "react";
import { Check, Lock } from "lucide-react";
import { useGetForm } from "~/hooks/api/form";
import { FormRenderer } from "~/components/public-form/FormRenderer";
import { FormFieldInput } from "~/components/public-form/FormFieldInput";
import { usePublicFormEngine } from "~/components/public-form/usePublicFormEngine";
import { computeTheme } from "~/components/public-form/FormThemeContext";
import {
  SketchCard,
  SketchPaperPage,
  SketchButton,
  SketchCheckmarkStampDoodle,
  SketchMountainFlagDoodle,
  SK,
} from "~/components/public-form/SketchPrimitives";
import { useEmbedMode } from "~/hooks/useEmbedMode";
import { useEmbedAutoResize } from "~/hooks/useEmbedAutoResize";
import type { FormField, FormFieldInputComponentType } from "~/components/public-form/types";
import type { FormThemeConfig } from "~/components/public-form/FormThemeContext";

interface PublicFormClientProps {
  formId: string;
  initialForm?: ReturnType<typeof useGetForm>["form"];
  isPreview?: boolean;
}

export function PublicFormClient({ formId, initialForm, isPreview }: PublicFormClientProps) {
  const isEmbedMode = useEmbedMode();
  const containerRef = useRef<HTMLDivElement>(null);

  useEmbedAutoResize({
    containerRef,
    formId,
    enabled: isEmbedMode,
  });

  const { form: fetchedForm, isLoading, error: fetchError, refetch } = useGetForm(formId, initialForm === undefined);
  const form = initialForm === undefined ? fetchedForm : initialForm;

  const {
    visibleFields,
    submitted,
    submitError,
    setSubmitError,
    wantEmailCopy,
    setWantEmailCopy,
    responseEmail,
    setResponseEmail,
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
  } = usePublicFormEngine({
    formId,
    form,
    isEmbedMode,
  });

  const activeTheme = (form?.theme as FormThemeConfig | null) || {};
  const activeTemplateId =
    activeTheme.templateId ||
    (form?.presentationMode === "conversational" ? "typeform-modern" : "modern-minimal");

  const computedTheme = useMemo(
    () => computeTheme((form?.theme as FormThemeConfig | null) || null),
    [form?.theme],
  );

  // Template Adaptive Loading State
  if (!initialForm && isLoading) {
    if (activeTemplateId === "sketch") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 flex justify-center items-center"
              : "min-h-screen flex items-center justify-center p-4 transition-colors"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
            color: computedTheme.textColor,
          }}
        >
          <div className="w-full max-w-sm">
            <SketchCard
              surfaceBg={computedTheme.surfaceBg || SK.surfaceBg}
              borderColor={computedTheme.borderColor || SK.border}
              className="p-8 text-center space-y-4"
            >
              <div className="size-10 rounded-xl mx-auto border-[1.5px] border-[#24201D] bg-[#FDFBF7] flex items-center justify-center">
                <span className="size-4 rounded-full border-2 border-[#1C1917] border-t-transparent animate-spin" />
              </div>
              <p
                className="text-xl font-bold text-[#1C1917]"
                style={{ fontFamily: SK.headingFont }}
              >
                Loading Form...
              </p>
            </SketchCard>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "classic-japanese") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 flex justify-center items-center font-serif"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-serif"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#EFEBE1",
            color: computedTheme.textColor || "#2C2A29",
            fontFamily: computedTheme.fontFamily || "'Cormorant Garamond', serif",
          }}
        >
          <div className="w-full max-w-sm p-8 text-center space-y-4 rounded-2xl border border-[#B74C45]/30 bg-[#F7F0E5] shadow-md">
            <div className="size-11 mx-auto rounded-full border border-[#B74C45]/50 bg-[#F7EBE8] flex items-center justify-center text-[#B74C45]">
              <span className="size-4.5 rounded-full border-2 border-[#B74C45] border-t-transparent animate-spin" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-[#2C2A29] tracking-wider">読み込み中...</p>
              <p className="text-xs text-[#6D6864] font-medium tracking-wide">Loading Form...</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "minimal-float") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 flex justify-center items-center font-sans"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-sans"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#0D0F10",
            color: computedTheme.textColor || "#F4F6F8",
            fontFamily: computedTheme.fontFamily,
          }}
        >
          <div className="w-full max-w-sm p-8 text-center space-y-4 rounded-3xl border border-white/20 bg-zinc-900/60 backdrop-blur-2xl shadow-2xl">
            <div className="size-11 mx-auto rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-[#F1EFEA]">
              <span className="size-4.5 rounded-full border-2 border-white/80 border-t-transparent animate-spin" />
            </div>
            <p className="text-sm font-semibold tracking-wider uppercase text-zinc-200">
              Loading Form...
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className={
          isEmbedMode
            ? "p-4 flex justify-center items-center"
            : "min-h-screen flex items-center justify-center p-4 transition-colors"
        }
        style={{
          backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
          color: computedTheme.textColor,
        }}
      >
        <div
          className={`w-full max-w-sm p-8 text-center space-y-4 shadow-xl ${
            activeTemplateId === "neo-brutalist"
              ? "rounded-none bg-[#FFFFFF] border-[3px] border-black text-black font-mono shadow-[6px_6px_0px_0px_#000000]"
              : activeTemplateId === "dark-command"
                ? "rounded-2xl bg-[#0e141a] border border-[#1e293b] text-slate-100 font-mono"
                : activeTemplateId === "corporate"
                  ? "rounded-md bg-white dark:bg-zinc-900 border-2 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  : "rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white"
          }`}
        >
          <div
            className={`size-11 mx-auto flex items-center justify-center ${
              activeTemplateId === "neo-brutalist"
                ? "rounded-none border-2 border-black bg-[#FFDC58] text-black shadow-[2px_2px_0px_0px_#000000]"
                : activeTemplateId === "dark-command"
                  ? "bg-[#05CE91]/10 border border-[#05CE91]/30 text-[#05CE91]"
                  : "bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
            }`}
          >
            <span
              className={`size-4.5 rounded-full border-2 border-current border-t-transparent animate-spin`}
              style={
                activeTemplateId === "neo-brutalist"
                  ? { borderColor: "#000000", borderTopColor: "transparent" }
                  : activeTemplateId !== "dark-command"
                    ? { borderColor: computedTheme.primaryColor, borderTopColor: "transparent" }
                    : undefined
              }
            />
          </div>
          <p className="text-sm font-semibold tracking-tight">Loading Form...</p>
        </div>
      </div>
    );
  }

  // Template Adaptive Form Not Found State
  if (initialForm === undefined && fetchError && fetchError.data?.code !== "NOT_FOUND") {
    return <div role="alert" className="p-8 text-center">Unable to load this form. <button onClick={() => void refetch()}>Try again</button></div>;
  }
  if (!form) {
    if (activeTemplateId === "sketch") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 text-center"
              : "min-h-screen flex items-center justify-center p-4 transition-colors"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
            color: computedTheme.textColor,
          }}
        >
          <div className="w-full max-w-sm">
            <SketchCard
              surfaceBg={computedTheme.surfaceBg || SK.surfaceBg}
              borderColor={computedTheme.borderColor || SK.border}
              className="p-8 text-center space-y-3"
            >
              <h1
                className="text-2xl font-bold text-[#1C1917]"
                style={{ fontFamily: SK.headingFont }}
              >
                Page Not Found
              </h1>
              <p className="text-sm text-[#57534E]">
                {"This form doesn't exist or has been removed."}
              </p>
            </SketchCard>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "classic-japanese") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 text-center font-serif"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-serif"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#EFEBE1",
            color: computedTheme.textColor || "#2C2A29",
            fontFamily: computedTheme.fontFamily || "'Cormorant Garamond', serif",
          }}
        >
          <div className="w-full max-w-sm p-8 text-center space-y-4 rounded-2xl border border-[#B74C45]/40 bg-[#F7F0E5] shadow-md">
            <div className="size-11 mx-auto rounded-full border border-[#B74C45] bg-[#F7EBE8] flex items-center justify-center font-bold text-lg text-[#B74C45]">
              無
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-[#2C2A29]">見つかりません</h1>
              <p className="text-xs text-[#6D6864] leading-relaxed">
                このフォームは存在しないか、削除されました。
              </p>
            </div>
            <p className="text-[11px] text-[#8C2822] tracking-wider uppercase font-sans">
              Page Not Found
            </p>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "minimal-float") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 text-center font-sans"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-sans"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#090D14",
            color: computedTheme.textColor || "#F4F6F8",
            fontFamily: computedTheme.fontFamily,
          }}
        >
          <div className="w-full max-w-sm p-8 text-center space-y-4 rounded-3xl border border-white/20 bg-slate-900/60 backdrop-blur-2xl shadow-2xl">
            <div className="size-11 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center font-mono font-bold text-rose-400">
              404
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">Form Not Found</h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              This form does not exist or has been permanently removed.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className={
          isEmbedMode
            ? "p-4 text-center"
            : "min-h-screen flex items-center justify-center p-4 transition-colors"
        }
        style={{
          backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
          color: computedTheme.textColor,
        }}
      >
        <div
          className={`w-full max-w-sm p-8 text-center space-y-3 shadow-xl ${
            activeTemplateId === "neo-brutalist"
              ? "rounded-none bg-[#FFFFFF] border-[3px] border-black text-black font-mono shadow-[6px_6px_0px_0px_#000000]"
              : activeTemplateId === "dark-command"
                ? "rounded-2xl bg-[#0d0e12] border border-[#262830] text-slate-100 font-mono"
                : activeTemplateId === "corporate"
                  ? "rounded-md bg-white dark:bg-zinc-900 border-2 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  : "rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white"
          }`}
        >
          <div
            className={`size-11 mx-auto flex items-center justify-center font-bold text-base ${
              activeTemplateId === "neo-brutalist"
                ? "rounded-none border-2 border-black bg-[#FF6B6B] text-white shadow-[2px_2px_0px_0px_#000000]"
                : "rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-500"
            }`}
          >
            !
          </div>
          <h1 className="text-lg font-bold">Form Not Found</h1>
          <p className="text-xs opacity-75 leading-relaxed">
            {"This form doesn't exist or has been permanently removed."}
          </p>
        </div>
      </div>
    );
  }

  // Template Adaptive Draft / Not Published State
  if (!form.isPublished && !isPreview) {
    if (activeTemplateId === "sketch") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 text-center"
              : "min-h-screen flex items-center justify-center p-4 transition-colors"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
            color: computedTheme.textColor,
          }}
        >
          <div className="w-full max-w-md">
            <SketchCard
              surfaceBg={computedTheme.surfaceBg || SK.surfaceBg}
              borderColor={computedTheme.borderColor || SK.border}
              className="p-8 text-center space-y-4"
            >
              <div className="size-11 rounded-xl mx-auto border-[1.5px] border-[#24201D] bg-[#FDFBF7] flex items-center justify-center text-[#1C1917]">
                <Lock className="size-5" />
              </div>
              <h1
                className="text-2xl font-bold text-[#1C1917]"
                style={{ fontFamily: SK.headingFont }}
              >
                Form In Draft Mode
              </h1>
              <p className="text-sm text-[#57534E]">
                This form is not published yet and is not accepting responses.
              </p>
            </SketchCard>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "classic-japanese") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 text-center font-serif"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-serif"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#EFEBE1",
            color: computedTheme.textColor || "#2C2A29",
            fontFamily: computedTheme.fontFamily || "'Cormorant Garamond', serif",
          }}
        >
          <div className="w-full max-w-md p-8 sm:p-10 text-center space-y-4 rounded-2xl border border-[#B74C45]/40 bg-[#F7F0E5] shadow-md">
            <div className="size-12 mx-auto rounded-full border border-[#B74C45] bg-[#F7EBE8] flex items-center justify-center text-[#B74C45]">
              <Lock className="size-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-[#2C2A29]">下書き (非公開)</h1>
              <p className="text-xs sm:text-sm text-[#6D6864] leading-relaxed">
                このフォームは現在準備中（下書き）のため、回答を受け付けておりません。
              </p>
            </div>
            <p className="text-[11px] text-[#8C2822] tracking-wider uppercase font-sans">
              Form In Draft Mode
            </p>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "minimal-float") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 text-center font-sans"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-sans"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#090D14",
            color: computedTheme.textColor || "#F4F6F8",
            fontFamily: computedTheme.fontFamily,
          }}
        >
          <div className="w-full max-w-md p-8 sm:p-10 text-center space-y-4 rounded-3xl border border-white/20 bg-slate-900/60 backdrop-blur-2xl shadow-2xl">
            <div className="size-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Lock className="size-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">Form Not Published</h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              This form is currently in draft mode and is not accepting responses yet.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className={
          isEmbedMode
            ? "p-4 text-center"
            : "min-h-screen flex items-center justify-center p-4 transition-colors"
        }
        style={{
          backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
          color: computedTheme.textColor,
        }}
      >
        <div
          className={`w-full max-w-md p-8 sm:p-10 text-center space-y-4 shadow-xl ${
            activeTemplateId === "neo-brutalist"
              ? "rounded-none bg-[#FFFFFF] border-[3px] border-black text-black font-mono shadow-[6px_6px_0px_0px_#000000]"
              : activeTemplateId === "dark-command"
                ? "rounded-2xl bg-[#0d0e12] border border-[#262830] text-slate-100 font-mono"
                : activeTemplateId === "corporate"
                  ? "rounded-md bg-white dark:bg-zinc-900 border-2 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  : "rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white"
          }`}
        >
          <div
            className={`size-12 mx-auto flex items-center justify-center ${
              activeTemplateId === "neo-brutalist"
                ? "rounded-none border-2 border-black bg-[#FFDC58] text-black shadow-[2px_2px_0px_0px_#000000]"
                : "rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500"
            }`}
          >
            <Lock className="size-5" />
          </div>
          <h1 className="text-xl font-bold">Form Not Published</h1>
          <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
            This form is currently in draft mode and is not accepting responses yet.
          </p>
        </div>
      </div>
    );
  }

  // Template Adaptive Success Screen
  if (submitted) {
    if (activeTemplateId === "sketch") {
      const isConversational = form?.presentationMode === "conversational";

      if (isConversational) {
        return (
          <div
            className={
              isEmbedMode
                ? "p-4 sm:p-6"
                : "min-h-screen flex items-center justify-center p-3 sm:p-6 lg:p-10 transition-colors"
            }
            style={{
              backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
              color: computedTheme.textColor,
            }}
          >
            <SketchPaperPage
              surfaceBg={computedTheme.surfaceBg || SK.surfaceBg}
              borderColor={computedTheme.borderColor || SK.border}
            >
              {/* Top Bar (Reference Bottom Row: Screen 4) */}
              <div className="flex items-center justify-between text-xs font-bold text-[#1C1917] tracking-widest uppercase">
                <span className="font-mono text-xs font-bold tracking-widest text-[#1C1917]">
                  RIVEN
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") window.location.href = "/";
                  }}
                  className="font-mono text-lg text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              {/* Conversational Mode Success Content (Large Editorial Layout) */}
              <div className="flex-1 flex flex-col items-center justify-center py-8 md:py-14 text-center max-w-xl mx-auto space-y-6">
                <div className="pt-2">
                  <SketchMountainFlagDoodle />
                </div>

                <div className="space-y-2">
                  <h1
                    className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#1C1917] tracking-tight leading-[1.15]"
                    style={{ fontFamily: SK.headingFont }}
                  >
                    All done!
                  </h1>
                  <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-md mx-auto">
                    Your response has been submitted successfully.
                  </p>
                </div>

                {emailCopySent && (
                  <div className="pt-3 border-t border-dashed border-[#24201D]/20 text-xs sm:text-sm text-[#57534E]">
                    A confirmation email with your response copy has been sent.
                  </div>
                )}

                <div className="pt-4 flex justify-center">
                  <SketchButton
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.location.href = "/";
                      }
                    }}
                    className="min-w-[170px] px-8 py-3.5 text-base"
                  >
                    Back to home
                  </SketchButton>
                </div>
              </div>

              {/* Bottom Spacer to balance the top bar */}
              <div className="h-4" />
            </SketchPaperPage>
          </div>
        );
      }

      // Classic Mode Success (Reference Top Row: Screen 3)
      return (
        <div
          className={
            isEmbedMode
              ? "p-4 sm:p-6 text-center"
              : "min-h-screen flex items-center justify-center p-4 transition-colors"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
            color: computedTheme.textColor,
          }}
        >
          <div className="w-full max-w-lg">
            <SketchCard
              surfaceBg={computedTheme.surfaceBg || SK.surfaceBg}
              borderColor={computedTheme.borderColor || SK.border}
              hasCornerMarks={true}
              className="p-8 sm:p-12 text-center space-y-7"
            >
              <div className="pt-2">
                <SketchCheckmarkStampDoodle />
              </div>

              <div className="space-y-2">
                <h1
                  className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1917] tracking-tight leading-[1.15]"
                  style={{ fontFamily: SK.headingFont }}
                >
                  You&apos;re all set!
                </h1>
                <p className="text-base text-[#57534E] leading-relaxed max-w-sm mx-auto">
                  We&apos;ve received your response and will get back to you soon.
                </p>
              </div>

              {emailCopySent && (
                <div className="pt-3 border-t border-dashed border-[#24201D]/20 text-xs text-[#57534E]">
                  A confirmation email with your response copy has been sent.
                </div>
              )}

              <div className="pt-2 flex justify-center">
                <SketchButton
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.location.href = "/";
                    }
                  }}
                  className="min-w-[170px] px-8 py-3.5 text-base"
                >
                  Back to home
                </SketchButton>
              </div>
            </SketchCard>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "dark-command") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-6 text-center font-mono"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-mono"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
            color: computedTheme.textColor,
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-[#0e141a] border border-[#1e293b] text-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Terminal Title Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[#1e293b] bg-[#111822] select-none">
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-[#ef4444] opacity-80" />
                <div className="size-2.5 rounded-full bg-chart-3 opacity-80" />
                <div className="size-2.5 rounded-full bg-[#10b981] opacity-80" />
                <span className="ml-2 text-xs font-mono text-slate-400">submit-receipt.log</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#05CE91]">
                <span className="size-1.5 rounded-full bg-[#05CE91]" />
                <span>EXIT_OK</span>
              </div>
            </div>

            <div className="p-8 sm:p-10 text-center space-y-5">
              <div className="size-14 rounded-xl mx-auto bg-[#05CE91]/10 border border-[#05CE91]/30 flex items-center justify-center text-[#05CE91] shadow-[0_0_20px_rgba(5,206,145,0.25)]">
                <Check className="size-7 stroke-[2.5]" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-1 text-xs text-slate-500 font-mono">
                  <span className="text-[#FF9D00]">status</span>:{" "}
                  <span className="text-[#05CE91]">200_OK</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-mono">
                  Response Captured
                </h1>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">
                  Payload successfully saved and committed to records.
                </p>
              </div>
              {emailCopySent && (
                <div className="pt-3 border-t border-[#1e293b] text-[11px] text-slate-400 font-mono">
                  {"// Confirmation transcript delivered to your email."}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "corporate") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-6 text-center font-sans"
              : "min-h-[100dvh] flex items-center justify-center p-4 transition-colors font-sans"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
            color: computedTheme.textColor,
            fontFamily: computedTheme.fontFamily,
          }}
        >
          <div 
            className="w-full max-w-[28rem] p-8 sm:p-12 text-center space-y-6 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_2px_8px_rgba(0,0,0,0.04),0_16px_32px_-4px_rgba(0,0,0,0.08)] rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{
              backgroundColor: computedTheme.surfaceBg,
              borderColor: computedTheme.borderColor,
              color: computedTheme.textColor,
            }}
          >
            <div 
              className="size-16 rounded-full mx-auto flex items-center justify-center shadow-inner"
              style={{ backgroundColor: computedTheme.primaryColor || "#0F172A" }}
            >
              <Check className="size-7 stroke-[2.5]" style={{ color: computedTheme.primaryForeground || "#ffffff" }} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] leading-tight">
                Response Submitted
              </h1>
              <p className="text-[15px] leading-relaxed opacity-75 font-medium" style={{ color: computedTheme.mutedTextColor || computedTheme.textColor }}>
                Thank you. Your submission has been securely recorded.
              </p>
            </div>
            {emailCopySent && (
              <div 
                className="pt-4 border-t text-[13px] font-medium opacity-60 mt-6" 
                style={{ borderColor: computedTheme.borderColor }}
              >
                A confirmation summary has been delivered to your email.
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTemplateId === "minimal-float") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-6 text-center font-sans"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-sans relative overflow-hidden"
          }
          style={{
            backgroundColor: isEmbedMode
              ? "transparent"
              : computedTheme.bodyBg || (computedTheme.isDark ? "#090D14" : "#F4F6F5"),
            color: computedTheme.textColor,
            fontFamily:
              computedTheme.fontFamily ||
              "'Newsreader', 'Playfair Display', 'Plus Jakarta Sans', serif",
          }}
        >
          {/* Atmospheric skybox backdrop */}
          {!isEmbedMode && (
            <div
              className="pointer-events-none fixed inset-0 z-0 opacity-80"
              style={{
                background: computedTheme.isDark
                  ? "radial-gradient(ellipse 90% 65% at 50% -10%, rgba(56, 189, 248, 0.12), transparent 70%), #090D14"
                  : "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(191, 212, 229, 0.4), transparent 75%), #F4F6F5",
              }}
            />
          )}

          <div
            className="relative z-10 w-full max-w-lg p-10 text-center rounded-[2rem] border shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-700"
            style={{
              backgroundColor: computedTheme.isDark ? "rgba(20, 20, 25, 0.65)" : "rgba(255, 255, 255, 0.75)",
              borderColor: computedTheme.isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
              boxShadow: computedTheme.isDark ? "inset 0 1px 0 rgba(255,255,255,0.1), 0 20px 40px rgba(0,0,0,0.5)" : "inset 0 1px 0 rgba(255,255,255,1), 0 20px 40px rgba(0,0,0,0.05)",
              color: computedTheme.textColor,
            }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-px pointer-events-none opacity-50"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${computedTheme.primaryColor || "#F1EFEA"}40 20%, ${computedTheme.primaryColor || "#F1EFEA"} 50%, ${computedTheme.primaryColor || "#F1EFEA"}40 80%, transparent 100%)`,
              }}
            />

            <div 
              className="size-16 rounded-full mx-auto flex items-center justify-center mb-6 shadow-inner animate-in spin-in-12 duration-700"
              style={{ backgroundColor: computedTheme.primaryColor || "#F1EFEA" }}
            >
              <Check className="size-8 stroke-[2.5]" style={{ color: computedTheme.primaryForeground || "#ffffff" }} />
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-medium tracking-tight">
                Submitted Successfully
              </h1>
              <p
                className="text-[15px] font-medium opacity-75 leading-relaxed max-w-sm mx-auto"
                style={{ color: computedTheme.mutedTextColor || computedTheme.textColor }}
              >
                Your response has been securely recorded. You may close this window.
              </p>
            </div>

            {emailCopySent && (
              <div
                className="pt-6 mt-6 border-t text-[13px] font-medium opacity-60"
                style={{
                  borderColor: computedTheme.isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
                }}
              >
                A confirmation receipt has been sent to your email.
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTemplateId === "classic-japanese") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-6 text-center"
              : "min-h-screen flex flex-col items-center justify-center relative font-serif"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : "#EFEBE1",
            color: "#2C2A29",
            fontFamily: computedTheme.fontFamily,
          }}
        >
          {/* Background artwork (OUTER) */}
          {!isEmbedMode && (
            <div className="fixed inset-0 z-0 bg-[#EFEBE1]">
              <div
                className="hidden sm:block absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('/japnese-bg-desktop.webp')" }}
              />
              <div
                className="block sm:hidden absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('/japnese-bg-mobile.webp')" }}
              />
            </div>
          )}

          <div
            className={`relative z-10 w-full max-w-185 flex flex-col items-center text-center ${
              isEmbedMode ? "p-6 sm:p-10" : "my-12 sm:my-20 p-8 sm:p-16 rounded-3xl"
            } transition-all duration-300 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.2),0_0_20px_rgba(0,0,0,0.05)] overflow-hidden`}
            style={{
              borderColor: isEmbedMode ? "transparent" : "rgba(44, 42, 41, 0.08)",
              borderWidth: isEmbedMode ? "0px" : "1px",
            }}
          >
            {/* INNER FORM BACKGROUND: Washi/Sakura Image */}
            <div className="absolute inset-0 bg-[#F7F0E5] z-0" />
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none z-0"
              style={{ backgroundImage: "url('/japnese-bg-cover.webp')" }}
            />
            <div className="absolute inset-0 bg-[#F7F0E5]/40 z-0 pointer-events-none" />

            {/* Content */}
            <div className="relative z-10 w-full flex flex-col items-center mt-8 mb-4">
              <div className="size-15 rounded-full bg-[#B74C45] text-[#FDFBF7] flex items-center justify-center text-[28px] shadow-sm font-serif mb-8">
                和
              </div>
              <h1 className="text-4xl sm:text-[42px] font-medium tracking-tight leading-[1.1] text-[#2C2A29] font-serif mb-4">
                Thank You
              </h1>
              <p className="text-[18px] leading-relaxed font-normal text-[#6D6864] font-sans max-w-md">
                Your response has been received. We appreciate your time.
              </p>

              {emailCopySent && (
                <div className="mt-8 pt-8 border-t border-[#B74C45]/20 text-[15px] font-medium text-[#6D6864] font-sans w-full max-w-md">
                  A confirmation receipt has been sent to your email.
                </div>
              )}

              <div className="mt-16 flex flex-col items-center justify-center space-y-5 text-center">
                <p className="text-[#9A9591] text-[14px] font-sans font-medium">
                  Small conversations can lead to great things.
                </p>
                <div className="w-10 h-px bg-[#B74C45]/60" />
                <div className="flex flex-col items-center">
                  <span className="text-[#6D6864] text-[15px] tracking-widest mb-1.5 font-serif">
                    また、どこかで
                  </span>
                  <span className="text-[#9A9591] text-[10px] tracking-[0.15em] font-sans font-semibold uppercase">
                    MATA, DOKOKADE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTemplateId === "neo-brutalist") {
      return (
        <div
          className={
            isEmbedMode
              ? "p-6 text-center font-mono"
              : "min-h-screen flex items-center justify-center p-4 transition-colors font-mono"
          }
          style={{
            backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg || "#F5F1E8",
            color: computedTheme.textColor || "#000000",
            fontFamily: computedTheme.fontFamily || "var(--font-manrope), sans-serif",
          }}
        >
          <div className="w-full max-w-md">
            <div
              className="relative w-full rounded-none border-[3px] border-black p-8 sm:p-12 text-center space-y-6"
              style={{
                backgroundColor: computedTheme.surfaceBg || "#FFFFFF",
                boxShadow: "8px 8px 0px 0px #000000",
              }}
            >
              {/* Badge Icon */}
              <div
                className="size-16 rounded-none border-[2.5px] border-black mx-auto flex items-center justify-center text-black shadow-[4px_4px_0px_0px_#000000]"
                style={{ backgroundColor: computedTheme.primaryColor || "#FFDC58" }}
              >
                <Check className="size-8 stroke-3" />
              </div>

              {/* Text */}
              <div className="space-y-2">
                <div className="inline-block px-3 py-1 border-2 border-black bg-black text-white text-xs font-mono font-black uppercase tracking-widest">
                  STATUS: RECORDED
                </div>
                <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black font-mono">
                  Thank You!
                </h1>
                <p className="text-xs sm:text-sm font-bold text-zinc-700 leading-relaxed font-mono">
                  Your submission has been captured and successfully registered.
                </p>
              </div>

              {emailCopySent && (
                <div className="pt-4 border-t-2 border-black text-xs font-black text-black font-mono uppercase tracking-wider">
                  ■ Receipt delivered to your email
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Default / Modern Minimal Success Screen
    return (
      <div
        className={
          isEmbedMode
            ? "p-6 text-center font-sans"
            : "min-h-screen flex items-center justify-center p-4 transition-colors font-sans"
        }
        style={{
          backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
          color: computedTheme.textColor,
        }}
      >
        <div
          className="w-full max-w-md p-8 sm:p-10 text-center space-y-5 shadow-sm rounded-2xl border backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200"
          style={{
            backgroundColor: computedTheme.surfaceBg,
            borderColor: computedTheme.borderColor,
            color: computedTheme.textColor,
          }}
        >
          <div className="size-13 rounded-full mx-auto bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
            <Check className="size-6 stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">Response Submitted</h1>
            <p className="text-sm leading-relaxed opacity-80 font-normal">
              Thank you. Your submission has been successfully recorded.
            </p>
          </div>
          {emailCopySent && (
            <div
              className="pt-3.5 border-t text-xs font-medium opacity-75"
              style={{ borderColor: computedTheme.borderColor }}
            >
              A confirmation email with your response summary has been sent.
            </div>
          )}
        </div>
      </div>
    );
  }

  const wrapperClass =
    "w-full min-h-0 flex flex-col items-center justify-start p-0 transition-colors";

  return (
    <div
      ref={containerRef}
      className={wrapperClass}
      style={{
        backgroundColor: isEmbedMode ? "transparent" : computedTheme.bodyBg,
        color: computedTheme.textColor,
      }}
    >
      {isPreview && (
        <div
          className={`w-full max-w-lg mt-4 mb-2 mx-4 p-3 border text-xs font-bold text-center flex items-center justify-center gap-2.5 shadow-sm z-50 ${
            activeTemplateId === "neo-brutalist"
              ? "rounded-none border-[2.5px] border-black bg-[#FFDC58] text-black font-mono shadow-[3px_3px_0px_0px_#000000]"
              : activeTemplateId === "sketch"
                ? "rounded-xl border-2 border-dashed border-[#2b2927] bg-[#fffdf5] text-[#1c1917] font-sans shadow-[2px_2px_0px_#2b2927]"
                : activeTemplateId === "classic-japanese"
                  ? "rounded-[10px] border border-[#B74C45]/40 bg-[#F7F0E5] text-[#8C2822] font-serif"
                  : activeTemplateId === "dark-command"
                    ? "rounded-md border border-[#05CE91]/40 bg-[#0e141a] text-[#05CE91] font-mono shadow-[0_0_10px_rgba(5,206,145,0.1)]"
                    : computedTheme.isDark
                      ? "rounded-full border-amber-500/30 bg-amber-950/40 text-amber-300 backdrop-blur-md"
                      : "rounded-full border-amber-500/20 bg-amber-500/10 text-amber-800 backdrop-blur-md"
          }`}
        >
          <span
            className={`inline-block size-2 ${
              activeTemplateId === "neo-brutalist"
                ? "rounded-none bg-black"
                : activeTemplateId === "dark-command"
                  ? "rounded-full bg-[#05CE91] animate-ping"
                  : "rounded-full bg-amber-500 animate-pulse"
            }`}
          />
          Preview Mode — Test how your form appears to respondents.
        </div>
      )}

      <FormRenderer
        isEmbedMode={isEmbedMode}
        form={{
          id: form.id,
          title: form.title,
          description: form.description,
          presentationMode: form.presentationMode,
          theme: (form.theme as FormThemeConfig | null) || null,
          fields: visibleFields as FormField[],
        }}
        FormFieldInputComponent={FormFieldInput as unknown as FormFieldInputComponentType}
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
        onDismissError={() => setSubmitError(null)}
      />
    </div>
  );
}
