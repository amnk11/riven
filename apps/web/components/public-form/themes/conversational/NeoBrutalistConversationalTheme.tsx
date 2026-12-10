"use client";

import React, { useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Send,
  Edit2,
  User,
  Mail,
  Phone,
  Hash,
  Link as LinkIcon,
  FileText,
  Lock,
  Calendar,
  Clock,
} from "lucide-react";
import {
  NeoButton,
  NeoCheckboxFrame,
  NeoProgress,
  NeoInputFrame,
} from "~/components/public-form/NeoBrutalistPrimitives";
import type { ConversationalThemeProps } from "~/components/public-form/types";

function getFieldIcon(type: string) {
  switch (type) {
    case "EMAIL":
      return <Mail className="size-5 stroke-[2.5]" />;
    case "PHONE":
      return <Phone className="size-5 stroke-[2.5]" />;
    case "NUMBER":
      return <Hash className="size-5 stroke-[2.5]" />;
    case "URL":
      return <LinkIcon className="size-5 stroke-[2.5]" />;
    case "LONG_TEXT":
      return <FileText className="size-5 stroke-[2.5]" />;
    case "PASSWORD":
      return <Lock className="size-5 stroke-[2.5]" />;
    case "DATE":
      return <Calendar className="size-5 stroke-[2.5]" />;
    case "TIME":
      return <Clock className="size-5 stroke-[2.5]" />;
    default:
      return <User className="size-5 stroke-[2.5]" />;
  }
}

export function NeoBrutalistConversationalTheme({
  isEmbedMode,
  form,
  sortedFields,
  currentField,
  currentIndex,
  totalQuestions,
  progressPercent,
  estimatedTime,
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
  // Keyboard shortcut listener: ESC to jump to review/restart
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (step === "QUESTION") {
          setStep("REVIEW");
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, setStep]);

  // 1. WELCOME STAGE
  if (step === "WELCOME") {
    return (
      <div className={`w-full max-w-5xl mx-auto ${isEmbedMode ? "my-2 p-1 sm:p-3" : "my-auto p-3 sm:p-6"} font-sans`}>
        <div className="w-full bg-[#F5F1E8] border-[3px] border-black rounded-none shadow-[8px_8px_0px_0px_#000000] flex flex-col">
          {/* Top Bar */}
          <div className="p-4 sm:p-6 border-b-[2.5px] border-black flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tighter text-black">RIVEN</span>
              <div className="size-3 bg-black rounded-none" />
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-black uppercase tracking-widest text-black border-b-2 border-black pb-0.5">
                FORM INITIALIZE
              </span>
            </div>
          </div>

          {/* Main Hero Split */}
          <div className={`grid grid-cols-1 lg:grid-cols-12 ${isEmbedMode ? "min-h-0" : "min-h-95"}`}>
            {/* Left Headline */}
            <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-black flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.88] text-black">
                  {form.title}
                </h1>
                <div className="w-24 h-1 bg-black" />
                {form.description && (
                  <p className="text-xs sm:text-sm font-mono text-zinc-700 leading-relaxed max-w-md">
                    {form.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-4 text-xs font-mono font-black text-black">
                <span>■ {totalQuestions} QUESTIONS</span>
                <span>•</span>
                <span>EST: {estimatedTime}</span>
              </div>
            </div>

            {/* Right Interactive CTA Area */}
            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-white space-y-8">
              <div className="space-y-4">
                <span className="text-xs font-mono font-black uppercase tracking-widest text-black block">
                  ■ SPECIFICATION READY
                </span>
                <p className="text-sm font-bold text-zinc-800 leading-relaxed">
                  Complete each prompt sequentially. Use your keyboard or click continue to advance.
                </p>
              </div>

              <div className="space-y-3">
                {totalQuestions === 0 ? (
                  <div className="p-4 bg-rose-500 text-white font-black uppercase text-sm border-[3px] border-black shadow-[4px_4px_0px_0px_#000000]">
                    ■ ERROR: NO FIELDS CONFIGURED
                  </div>
                ) : (
                  <>
                    <NeoButton
                      type="button"
                      onClick={() => setStep("QUESTION")}
                      className="w-full h-14 text-base font-black"
                      icon={<ArrowRight className="size-5 stroke-3" />}
                    >
                      START FORM
                    </NeoButton>
                    <p className="text-[11px] font-mono font-bold text-center text-zinc-600">
                      ■ PRESS ENTER TO BEGIN
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. REVIEW STAGE
  if (step === "REVIEW") {
    return (
      <div className={`w-full max-w-5xl mx-auto ${isEmbedMode ? "my-2 p-1 sm:p-2" : "my-auto p-3 sm:p-6"} font-sans`}>
        <div className="w-full bg-[#F5F1E8] border-[3px] border-black rounded-none shadow-[8px_8px_0px_0px_#000000] flex flex-col">
          {/* Top Bar */}
          <div className="p-4 sm:p-6 border-b-[2.5px] border-black flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tighter text-black">RIVEN</span>
              <div className="size-3 bg-black rounded-none" />
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-black uppercase tracking-widest text-black border-b-2 border-black pb-0.5">
                FORM REVIEW — FINAL
              </span>
            </div>
          </div>

          {/* Review Grid & Form Submission */}
          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-1">
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter text-black">
                VERIFY RESPONSES
              </h2>
              <p className="text-xs font-mono text-zinc-700">
                Review all answers before final transmission. Click any field to edit.
              </p>
            </div>

            {/* Answers Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[44vh] overflow-y-auto pr-1">
              {sortedFields.map((field, i) => {
                const { displayVal, hasAnswer } = getDisplayValueForReview(field);
                const hasError = Boolean(errors[field.id]) || (field.isRequired && !hasAnswer);

                return (
                  <div
                    key={field.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setCurrentIndex(i);
                      setStep("QUESTION");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setCurrentIndex(i);
                        setStep("QUESTION");
                      }
                    }}
                    className={`p-4 rounded-none border-2 transition-all cursor-pointer group flex items-start justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${
                      hasError
                        ? "border-red-600 bg-red-50 shadow-[3px_3px_0px_0px_#dc2626]"
                        : "border-black bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#000000] shadow-[2px_2px_0px_0px_#000000]"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono font-black text-black">
                          ■ 0{i + 1}
                        </span>
                        <p className="text-xs font-black uppercase text-black truncate">
                          {field.label}
                        </p>
                        {field.isRequired && <span className="text-red-600 font-black">*</span>}
                      </div>
                      <p
                        className="text-xs font-mono font-bold truncate"
                        style={{
                          color: hasError ? "#dc2626" : hasAnswer ? "#000000" : "#71717A",
                        }}
                      >
                        {hasError && !hasAnswer ? "REQUIRED — MISSING VALUE" : displayVal}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 mt-0.5">
                      {hasError && (
                        <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded-none border border-red-600 bg-red-100 text-red-700">
                          FIX ✎
                        </span>
                      )}
                      <Edit2 className="size-3.5 text-zinc-500 group-hover:text-black" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Email Receipt */}
            <div className="pt-4 border-t-[2.5px] border-black space-y-3">
              <NeoCheckboxFrame
                id="wantEmailCopyReviewNeo"
                checked={wantEmailCopy}
                onChange={(checked) => setWantEmailCopy(checked)}
                label="Send confirmation receipt to my email"
              />

              {wantEmailCopy && (
                <div className="pt-1">
                  <NeoInputFrame className="p-0">
                    <input
                      type="email"
                      placeholder="developer@domain.com"
                      value={responseEmail}
                      onChange={(e) => setResponseEmail(e.target.value)}
                      className="w-full text-xs font-mono font-semibold h-11 px-4 bg-transparent text-black placeholder:text-zinc-500 focus:outline-none"
                    />
                  </NeoInputFrame>
                </div>
              )}
            </div>

            {renderSubmitError()}

            {/* Action Bar */}
            <div className="flex items-center justify-between gap-4 pt-4 border-t-[2.5px] border-black">
              <button
                type="button"
                onClick={() => {
                  setCurrentIndex(totalQuestions - 1);
                  setStep("QUESTION");
                }}
                className="text-xs font-mono font-black uppercase text-black hover:underline cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="size-4 stroke-[2.5]" />
                RETURN TO QUESTIONS
              </button>

              <NeoButton
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
                variant="primary"
                className="h-13 px-8 font-black"
                icon={
                  isSubmitting ? (
                    <span className="size-4 rounded-none border-2 border-black border-t-transparent animate-spin" />
                  ) : (
                    <Send className="size-4 stroke-3" />
                  )
                }
              >
                {isSubmitting ? "TRANSMITTING..." : "SUBMIT FORM ↵"}
              </NeoButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. QUESTION STAGE (Architectural Split Layout matching Reference Image)
  if (!currentField) return null;

  const currentStepNumber = String(currentIndex + 1).padStart(2, "0");
  const totalQuestionsFormatted = String(totalQuestions).padStart(2, "0");
  const fieldIcon = getFieldIcon(currentField.type);

  return (
    <div className={`w-full max-w-6xl mx-auto ${isEmbedMode ? "my-2 p-1 sm:p-2" : "my-auto p-2 sm:p-6"} font-sans`}>
      <div className="w-full bg-[#F5F1E8] border-[3px] border-black rounded-none shadow-[8px_8px_0px_0px_#000000] flex flex-col transition-all">
        {/* Top Header Bar */}
        <div className="p-4 sm:p-6 border-b-[2.5px] border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-black text-xl sm:text-2xl tracking-tighter text-black">
              RIVEN
            </span>
            <div className="size-3 bg-black rounded-none" />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <span className="text-xs font-mono font-black uppercase tracking-widest text-black border-b-2 border-black pb-0.5">
                FORM {currentStepNumber} / {totalQuestionsFormatted}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStep("REVIEW")}
              className="px-2.5 py-1 text-[11px] font-mono font-black uppercase tracking-wider text-black border-2 border-black bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              [ESC] REVIEW
            </button>
          </div>
        </div>

        {/* Main Architectural Split Grid */}
        <div className={`grid grid-cols-1 lg:grid-cols-12 ${isEmbedMode ? "min-h-0" : "min-h-105"}`}>
          {/* Left Column (45% width): Static Form Title & Description (Collapsed on Mobile) */}
          <div className="lg:col-span-5 p-4 sm:p-6 lg:p-12 border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-black flex flex-col justify-between space-y-4 lg:space-y-6">
            <div className="lg:hidden flex items-center justify-between gap-3 pb-1">
              <span className="font-mono text-xs font-black uppercase tracking-tight truncate text-black">
                {form.title}
              </span>
              <span className="font-mono text-xs font-black text-black shrink-0">
                ■ {currentStepNumber} / {totalQuestionsFormatted}
              </span>
            </div>

            <div className="hidden lg:block space-y-4">
              {/* Massive Form Title Display Headline */}
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.88] text-black wrap-break-word">
                {form.title}
              </h2>

              <div className="w-full h-[2.5px] bg-black my-4" />

              {/* Monospace Form Description */}
              {form.description ? (
                <p className="text-xs sm:text-sm font-mono text-zinc-700 leading-relaxed max-w-sm">
                  {form.description}
                </p>
              ) : (
                <p className="text-xs sm:text-sm font-mono text-zinc-600 leading-relaxed">
                  Complete each prompt to proceed with this transmission.
                </p>
              )}
            </div>

            {/* Bottom Left Stepped Geometric Block */}
            <div className="hidden sm:flex items-end justify-between pt-6">
              <div className="flex items-end">
                <div className="size-14 bg-[#FFDC58] border-[2.5px] border-black flex items-center justify-center">
                  <ArrowRight className="size-6 stroke-3 text-black" />
                </div>
                <div className="w-8 h-8 bg-[#FFDC58] border-t-[2.5px] border-r-[2.5px] border-b-[2.5px] border-black" />
              </div>

              <div className="text-[10px] font-mono font-black uppercase tracking-widest text-black">
                {["DATE", "TIME", "FILE_UPLOAD"].includes(currentField.type)
                  ? "■ CLICK NEXT TO CONTINUE"
                  : "■ PRESS ENTER TO CONTINUE"}
              </div>
            </div>
          </div>

          {/* Right Column (55% width): Input Control & Vertical Track */}
          <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between bg-[#F5F1E8]">
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1 space-y-4">
                {/* Field Label Bar */}
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-mono font-black uppercase tracking-widest text-black flex items-center gap-2">
                    <span className="size-6 bg-[#FFDC58] border-2 border-black flex items-center justify-center p-0.5 text-black shrink-0">
                      {fieldIcon}
                    </span>
                    <span>{currentField.label}</span>
                    {currentField.isRequired && (
                      <span className="text-red-600 font-black">*</span>
                    )}
                  </span>
                  {!currentField.isRequired && (
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">
                      (OPTIONAL)
                    </span>
                  )}
                </div>

                {/* Question Helper Description */}
                {currentField.description && (
                  <p className="text-xs font-mono text-zinc-700 leading-relaxed">
                    {currentField.description}
                  </p>
                )}

                {/* Form Input Component */}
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

              {/* Vertical Progress Track on Right Edge */}
              <div className="hidden sm:block shrink-0 pt-2 pl-2">
                <NeoProgress
                  value={progressPercent}
                  orientation="vertical"
                />
              </div>
            </div>

            {/* Mobile Progress Bar */}
            <div className="sm:hidden pt-6">
              <NeoProgress value={progressPercent} label={`Step ${currentIndex + 1} of ${totalQuestions}`} />
            </div>
          </div>
        </div>

        {/* Bottom Horizontal Action Bar */}
        <div className="p-4 sm:p-6 border-t-[2.5px] border-black flex items-center justify-between bg-[#F5F1E8]">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="text-xs sm:text-sm font-mono font-black uppercase tracking-widest text-black hover:underline disabled:opacity-30 disabled:hover:no-underline disabled:cursor-not-allowed cursor-pointer"
          >
            BACK
          </button>

          <NeoButton
            type="button"
            onClick={handleNext}
            variant="primary"
            className="h-12 sm:h-13 px-7 sm:px-10 text-xs sm:text-sm font-black"
            icon={<ArrowRight className="size-4 stroke-3" />}
          >
            {currentIndex === totalQuestions - 1 ? "REVIEW →" : "CONTINUE →"}
          </NeoButton>
        </div>
      </div>
    </div>
  );
}
