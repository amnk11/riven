"use client";

import React, { useEffect } from "react";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import {
  SketchPaperPage,
  SketchButton,
  SketchBackButton,
  SketchPencilProgress,
  SketchCoffeeCupDoodle,
  SketchCheckboxFrame,
  SketchInputFrame,
  SK,
} from "~/components/public-form/SketchPrimitives";
import type { ConversationalThemeProps } from "~/components/public-form/types";

export function SketchConversationalTheme({
  isEmbedMode,
  form,
  sortedFields,
  currentField,
  currentIndex,
  totalQuestions,
  step,
  setStep,
  setCurrentIndex,
  handleNext,
  handlePrev,
  FormFieldInputComponent,
  onSubmit,
  wantEmailCopy,
  setWantEmailCopy,
  responseEmail,
  setResponseEmail,
  isSubmitting,
  register,
  handleSubmit,
  setValue,
  watch,
  control,
  errors,
  renderSubmitError,
  getDisplayValueForReview,
}: ConversationalThemeProps) {
  const t = useFormTheme();

  // Keyboard shortcut listener for conversational flow (Enter to advance)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        const activeTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
        if (activeTag === "textarea") return;

        if (step === "WELCOME") {
          e.preventDefault();
          setStep("QUESTION");
        } else if (step === "QUESTION") {
          e.preventDefault();
          handleNext();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, setStep, handleNext]);

  // ══════════════════════════════════════════════════════════════════
  // 1. WELCOME STAGE (Reference Bottom Row: Screen 1)
  // Large viewport-dominant paper page with data-driven Title & Description
  // ══════════════════════════════════════════════════════════════════
  if (step === "WELCOME") {
    return (
      <div
        className={`w-full max-w-5xl xl:max-w-6xl ${
          isEmbedMode ? "my-2 p-1" : "my-auto py-3 sm:py-6"
        } px-2 sm:px-4 flex justify-center animate-in fade-in duration-200`}
      >
        <SketchPaperPage
          surfaceBg={t.surfaceBg || SK.surfaceBg}
          className="min-h-[76vh] md:min-h-[82vh] lg:min-h-[85vh] p-6 sm:p-10 md:p-14 lg:p-16 flex flex-col justify-between"
        >
          {/* Top Brand Header: RIVEN on left, 1/— on right */}
          <div className="flex items-center justify-between text-xs font-bold text-[#1C1917] tracking-widest uppercase">
            <span className="font-mono text-sm tracking-widest font-black">RIVEN</span>
            <span className="font-mono text-[#57534E] text-xs font-semibold">1 / —</span>
          </div>

          {/* Center Composition: Generous whitespace around coffee doodle, data-driven title & description */}
          <div className="my-auto py-8 sm:py-14 md:py-18 flex flex-col items-center text-center space-y-6 sm:space-y-8 max-w-xl lg:max-w-2xl mx-auto w-full">
            {/* Steaming Coffee Mug Illustration with Sunburst Ticks */}
            <SketchCoffeeCupDoodle className="w-20 h-18 sm:w-24 sm:h-22 shrink-0" />

            {/* Actual Form Title (DATA-DRIVEN from form.title) */}
            <div className="space-y-3.5 w-full">
              <h1
                className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#1C1917] leading-[1.1]"
                style={{ fontFamily: SK.headingFont }}
              >
                {form.title || "Let's get started"}
              </h1>

              {/* Actual Form Description (DATA-DRIVEN from form.description) */}
              {form.description ? (
                <p className="text-sm sm:text-base md:text-lg text-[#57534E] leading-relaxed font-normal max-w-lg mx-auto">
                  {form.description}
                </p>
              ) : (
                <p className="text-sm sm:text-base text-[#78716C] font-normal">
                  Fill in the questions below. Takes about {Math.max(1, Math.ceil(totalQuestions * 0.5))} min.
                </p>
              )}
            </div>

            {/* Hand-drawn Loop Flourish (Reference Screen 1) */}
            <div className="pt-1 select-none pointer-events-none" aria-hidden="true">
              <svg
                width="36"
                height="18"
                viewBox="0 0 36 18"
                fill="none"
                stroke="#24201D"
                strokeWidth="1.5"
                strokeLinecap="round"
                className="opacity-60 mx-auto"
              >
                <path d="M 6 8 C 16 2, 26 16, 18 16 C 10 16, 12 4, 30 10" />
              </svg>
            </div>

            {/* Primary Action Button */}
            <div className="pt-2 sm:pt-4">
              {totalQuestions === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-[#24201D]/25 bg-white/50 text-center">
                  <p className="text-xs text-[#78716C]">This form has no questions configured yet.</p>
                </div>
              ) : (
                <SketchButton
                  type="button"
                  onClick={() => setStep("QUESTION")}
                  className="px-8 py-3.5 text-base sm:text-lg font-medium shadow-[3px_3px_0px_rgba(36,32,29,0.15)] min-w-[170px]"
                >
                  <span>Start</span>
                  <span>→</span>
                </SketchButton>
              )}
            </div>
          </div>

          {/* Bottom subtle metadata row */}
          <div className="pt-4 border-t border-dashed border-[#24201D]/15 flex items-center justify-between text-[11px] font-mono text-[#78716C]">
            <span>SKETCHBOOK PROTOTYPE</span>
            <span>
              {totalQuestions} {totalQuestions === 1 ? "question" : "questions"}
            </span>
          </div>
        </SketchPaperPage>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════
  // 2. REVIEW STAGE (Reference Bottom Row: Screen 3)
  // ══════════════════════════════════════════════════════════════════
  // ══════════════════════════════════════════════════════════════════
  // 2. REVIEW STAGE (Reference Bottom Row: Screen 3)
  // Large viewport-dominant paper page with checklist and edit links
  // ══════════════════════════════════════════════════════════════════
  if (step === "REVIEW") {
    return (
      <div
        className={`w-full max-w-5xl xl:max-w-6xl ${
          isEmbedMode ? "my-2 p-1" : "my-auto py-3 sm:py-6"
        } px-2 sm:px-4 flex justify-center animate-in fade-in duration-200`}
      >
        <SketchPaperPage
          surfaceBg={t.surfaceBg || SK.surfaceBg}
          className="min-h-[76vh] md:min-h-[82vh] lg:min-h-[85vh] p-6 sm:p-10 md:p-14 lg:p-16 flex flex-col justify-between"
        >
          {/* Top Header: RIVEN on left, total/total on right, full pencil scribble progress */}
          <div className="space-y-3 w-full">
            <div className="flex items-center justify-between text-xs font-bold text-[#1C1917] tracking-widest uppercase">
              <span className="font-mono text-sm tracking-widest font-black">RIVEN</span>
              <span className="font-mono text-[#57534E] text-xs font-semibold">
                {totalQuestions} / {totalQuestions}
              </span>
            </div>
            {/* 100% Pencil Progress Line */}
            <SketchPencilProgress current={totalQuestions} total={totalQuestions} />
          </div>

          {/* Review Details Area */}
          <div className="my-auto py-6 sm:py-10 w-full flex flex-col items-center justify-center">
            <div className="w-full max-w-2xl lg:max-w-3xl space-y-6">
              {/* Review Heading & Subtitle */}
              <div className="space-y-1">
                <h2
                  className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917]"
                  style={{ fontFamily: SK.headingFont }}
                >
                  Review your details
                </h2>
                <p className="text-sm sm:text-base text-[#57534E]">
                  Make sure everything looks good.
                </p>
              </div>

              {/* Checklist of Responses (NO nested cards! Clean rows with dashed dividers) */}
              <div className="divide-y divide-dashed divide-[#24201D]/20 border-y border-dashed border-[#24201D]/25 max-h-[46vh] overflow-y-auto pr-2">
                {sortedFields.map((field, i) => {
                  const { displayVal, hasAnswer } = getDisplayValueForReview(field);
                  const hasError = Boolean(errors[field.id]) || (field.isRequired && !hasAnswer);

                  return (
                    <div
                      key={field.id}
                      className="py-3.5 sm:py-4 flex items-start justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <span className="text-xs font-semibold tracking-wider text-[#57534E] uppercase block">
                          {field.label}
                        </span>
                        <p
                          className={`text-base sm:text-lg font-medium leading-snug break-words ${
                            hasError && !hasAnswer ? "text-red-600 italic text-sm" : "text-[#1C1917]"
                          }`}
                        >
                          {hasError && !hasAnswer ? "Required — Please answer" : displayVal}
                        </p>
                      </div>

                      {/* Restrained Sketch-Blue Edit Action */}
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentIndex(i);
                          setStep("QUESTION");
                        }}
                        className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline flex items-center gap-1 shrink-0 pt-0.5 cursor-pointer"
                      >
                        <span>Edit</span>
                        <span className="text-[11px]">→</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Email Confirmation Copy Option */}
              <div className="pt-2 space-y-2">
                <SketchCheckboxFrame
                  id="wantEmailCopyReviewSketch"
                  checked={wantEmailCopy}
                  onChange={(checked) => setWantEmailCopy(checked)}
                  label={
                    <span className="text-xs sm:text-sm text-[#57534E]">
                      Send me a confirmation copy of my responses via email
                    </span>
                  }
                />

                {wantEmailCopy && (
                  <div className="pt-1">
                    <SketchInputFrame>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={responseEmail}
                        onChange={(e) => setResponseEmail(e.target.value)}
                        className="w-full text-sm h-11 px-3.5 bg-transparent text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none"
                      />
                    </SketchInputFrame>
                  </div>
                )}
              </div>

              {renderSubmitError()}
            </div>
          </div>

          {/* Navigation Bar: ← Back on left, Submit → on right */}
          <div className="flex items-center justify-between w-full pt-6 border-t border-dashed border-[#24201D]/20">
            <SketchBackButton
              onClick={() => {
                setCurrentIndex(totalQuestions - 1);
                setStep("QUESTION");
              }}
            />

            <SketchButton
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
              className="min-w-[150px]"
            >
              {isSubmitting ? (
                <span>Submitting...</span>
              ) : (
                <>
                  <span>Submit</span>
                  <span>→</span>
                </>
              )}
            </SketchButton>
          </div>
        </SketchPaperPage>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════
  // 3. SINGLE QUESTION STAGE (Reference Bottom Row: Screen 2)
  // Large viewport-dominant paper page with prominent question & clean inputs
  // ══════════════════════════════════════════════════════════════════
  if (!currentField) {
    return (
      <div className="w-full max-w-5xl xl:max-w-6xl my-auto p-4 flex justify-center">
        <SketchPaperPage className="p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#1C1917]">No questions in this form.</p>
        </SketchPaperPage>
      </div>
    );
  }

  return (
    <div
      className={`w-full max-w-5xl xl:max-w-6xl ${
        isEmbedMode ? "my-2 p-1" : "my-auto py-3 sm:py-6"
      } px-2 sm:px-4 flex justify-center animate-in fade-in duration-200`}
    >
      <SketchPaperPage
        surfaceBg={t.surfaceBg || SK.surfaceBg}
        className="min-h-[76vh] md:min-h-[82vh] lg:min-h-[85vh] p-6 sm:p-10 md:p-14 lg:p-16 flex flex-col justify-between"
      >
        {/* Top Header: RIVEN on left, step number on right, pencil scribble progress bar */}
        <div className="space-y-3 w-full">
          <div className="flex items-center justify-between text-xs font-bold text-[#1C1917] tracking-widest uppercase">
            <span className="font-mono text-sm tracking-widest font-black">RIVEN</span>
            <span className="font-mono text-[#57534E] text-xs font-semibold">
              {currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          {/* Authentic Pencil Scribble Progress Line */}
          <SketchPencilProgress current={currentIndex + 1} total={totalQuestions} />
        </div>

        {/* Center Content Area: Large visually dominant question + clean inputs (NO nested cards!) */}
        <div className="my-auto py-8 sm:py-14 md:py-16 w-full flex flex-col items-center justify-center">
          <div className="w-full max-w-xl lg:max-w-2xl space-y-6 sm:space-y-8">
            {/* Question Heading & Description */}
            <div className="space-y-2.5">
              <h2
                className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1917] leading-[1.15] tracking-tight"
                style={{ fontFamily: SK.headingFont }}
              >
                {currentField.label}
                {currentField.isRequired && (
                  <span className="text-red-600 font-bold ml-1.5">*</span>
                )}
              </h2>

              {currentField.description && (
                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed font-normal">
                  {currentField.description}
                </p>
              )}
            </div>

            {/* Dynamic Form Field Component (Directly on the paper surface!) */}
            <div className="w-full py-1">
              <FormFieldInputComponent
                key={currentField.id}
                field={currentField}
                register={register}
                setValue={setValue}
                watch={watch}
                control={control}
                errors={errors}
                variant="conversational"
                stepIndex={currentIndex}
                totalSteps={totalQuestions}
              />
            </div>
          </div>
        </div>

        {/* Navigation Bar: ← Back on left, Next → on right */}
        <div className="flex items-center justify-between w-full pt-6 border-t border-dashed border-[#24201D]/20">
          <SketchBackButton
            onClick={handlePrev}
            disabled={currentIndex === 0}
          />

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-block text-[11px] font-mono text-[#78716C]">
              Press <kbd className="px-1.5 py-0.5 rounded border border-[#24201D]/30 bg-white text-[10px]">Enter ↵</kbd>
            </span>
            <SketchButton
              type="button"
              onClick={handleNext}
              className="min-w-[130px] sm:min-w-[150px]"
            >
              <span>{currentIndex === totalQuestions - 1 ? "Review" : "Next"}</span>
              <span>→</span>
            </SketchButton>
          </div>
        </div>
      </SketchPaperPage>
    </div>
  );
}
