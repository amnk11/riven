"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight, ArrowLeft, Send, Edit2 } from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "motion/react";
import { Input } from "~/components/ui/input";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import type { ConversationalThemeProps } from "~/components/public-form/types";

export function TypeformModernTheme({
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
  const t = useFormTheme();
  
  // Track direction for swipe animations
  const [direction, setDirection] = useState(1);
  const [prevIdx, setPrevIdx] = useState(currentIndex);

  useEffect(() => {
    if (currentIndex !== prevIdx) {
      setDirection(currentIndex > prevIdx ? 1 : -1);
      setPrevIdx(currentIndex);
    }
  }, [currentIndex, prevIdx]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      handleNext();
    } else if (info.offset.x > swipeThreshold) {
      handlePrev();
    }
  };

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      zIndex: 0,
      x: dir < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95,
    })
  };

  // 1. WELCOME STAGE
  if (step === "WELCOME") {
    return (
      <div
        className={`w-full max-w-3xl px-6 sm:px-12 py-16 sm:py-24 flex flex-col items-center justify-center text-center ${isEmbedMode ? "my-2" : "my-auto"}`}
        style={{
          color: t.textColor,
          fontFamily: t.fontFamily,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-10 w-full"
        >

          <div className="space-y-6 max-w-2xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.15] text-balance">
              {form.title}
            </h1>
            {form.description && (
              <p className="text-lg sm:text-xl opacity-75 leading-relaxed font-normal text-balance max-w-xl mx-auto">
                {form.description}
              </p>
            )}
          </div>

          <div
            className="flex items-center justify-center gap-6 text-sm font-semibold opacity-60 pt-6"
          >
            <div className="flex items-center gap-2">
               <svg className="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
               </svg>
               <span>{totalQuestions} Questions</span>
            </div>
            <span className="opacity-50">•</span>
            <div className="flex items-center gap-2">
               <svg className="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
               <span>{estimatedTime || "2 min"}</span>
            </div>
          </div>

          <div className="pt-10">
            {totalQuestions === 0 ? (
              <div className="py-4 rounded-xl border border-dashed border-rose-500/30 bg-rose-500/10 text-rose-400 text-sm font-semibold inline-block px-8">
                This form has no fields yet.
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", bounce: 0.4, duration: 0.4 }}
                onClick={() => setStep("QUESTION")}
                className="group relative inline-flex h-14 sm:h-16 items-center justify-center gap-3 rounded-full px-12 font-bold text-base sm:text-lg tracking-wide shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 overflow-hidden mx-auto"
                style={{
                  backgroundColor: t.primaryColor,
                  color: t.primaryForeground || "#fff",
                }}
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                <span className="relative z-10">Get Started</span>
                <ArrowRight className="size-5 relative z-10 group-hover:translate-x-1.5 transition-transform duration-300 ease-out" />
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. REVIEW STAGE
  if (step === "REVIEW") {
    return (
      <div
        className={`w-full max-w-2xl p-6 sm:p-10 rounded-[2rem] border space-y-8 shadow-sm ${isEmbedMode ? "my-2" : "my-auto"}`}
        style={{
          backgroundColor: t.surfaceBg,
          borderColor: t.borderColor,
          color: t.textColor,
          fontFamily: t.fontFamily,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.5 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5" style={{ borderColor: t.borderColor }}>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Review Responses
              </h2>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setCurrentIndex(0);
                setStep("QUESTION");
              }}
              className="h-10 px-4 text-sm font-semibold rounded-xl border cursor-pointer hover:opacity-80 transition-opacity"
              style={{
                borderColor: t.borderColor,
                color: t.textColor,
                backgroundColor: t.inputBg,
              }}
            >
              Start Over
            </motion.button>
          </div>

          {/* Answer Cards List */}
          <div className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto pr-2">
            {sortedFields.map((field, i) => {
              const { displayVal, hasAnswer } = getDisplayValueForReview(field);
              const hasError = Boolean(errors[field.id]) || (field.isRequired && !hasAnswer);

              return (
                <motion.div
                  whileTap={{ scale: 0.985 }}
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
                  className={`p-4 sm:p-5 rounded-2xl border transition-colors cursor-pointer group flex items-start justify-between gap-4 focus:outline-none focus-visible:ring-2 ${
                    hasError ? "border-rose-500/80 bg-rose-500/5 ring-1 ring-rose-500/40" : ""
                  }`}
                  style={{
                    backgroundColor: hasError ? undefined : t.inputBg,
                    borderColor: hasError ? undefined : t.borderColor,
                  }}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold opacity-70" style={{ color: t.textColor }}>
                        {field.label}
                      </p>
                      {field.isRequired && <span className="text-rose-500 text-sm font-bold">*</span>}
                    </div>
                    <p
                      className="text-base font-medium truncate"
                      style={{
                        color: hasError ? "#f43f5e" : hasAnswer ? t.primaryColor : t.mutedTextColor,
                      }}
                    >
                      {hasError && !hasAnswer ? "Required — Please answer" : displayVal}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 mt-1">
                    {hasError && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-500 border border-rose-500/30">
                        Fix
                      </span>
                    )}
                    <Edit2
                      className="size-4 opacity-30 group-hover:opacity-100 transition-opacity"
                      style={{ color: t.textColor }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Email Receipt Section */}
          <div className="pt-4 border-t space-y-4" style={{ borderColor: t.borderColor }}>
            <label
              htmlFor="wantEmailCopyReviewConversational"
              className="flex items-center gap-3 p-4 rounded-2xl border cursor-pointer select-none group"
              style={{
                backgroundColor: t.inputBg,
                borderColor: t.borderColor,
              }}
            >
              <motion.div
                whileTap={{ scale: 0.9 }}
                className="relative size-5 rounded-md border flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: wantEmailCopy ? t.primaryColor : "transparent",
                  borderColor: wantEmailCopy ? t.primaryColor : t.borderColor,
                }}
              >
                <AnimatePresence>
                  {wantEmailCopy && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      className="absolute text-xs font-bold"
                      style={{ color: t.primaryForeground || "#ffffff" }}
                    >
                      ✓
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
              <input
                id="wantEmailCopyReviewConversational"
                type="checkbox"
                checked={wantEmailCopy}
                onChange={(e) => setWantEmailCopy(e.target.checked)}
                className="sr-only"
              />
              <span
                className="text-sm font-medium opacity-90 group-hover:opacity-100 transition-opacity"
                style={{ color: t.textColor }}
              >
                Send me a confirmation receipt with my response summary
              </span>
            </label>

            <AnimatePresence>
              {wantEmailCopy && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2">
                    <Input
                      type="email"
                      placeholder="Enter email address..."
                      value={responseEmail}
                      onChange={(e) => setResponseEmail(e.target.value)}
                      className="text-sm h-12 rounded-xl border"
                      style={{
                        backgroundColor: t.inputBg,
                        borderColor: t.borderColor,
                        color: t.textColor,
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {renderSubmitError()}

          {/* Action Bar */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t" style={{ borderColor: t.borderColor }}>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setCurrentIndex(totalQuestions - 1);
                setStep("QUESTION");
              }}
              className="h-12 px-6 rounded-xl text-sm font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 flex items-center"
              style={{ color: t.mutedTextColor }}
            >
              <ArrowLeft className="size-4 mr-2" />
              Back
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.96 }}
              disabled={isSubmitting}
              onClick={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
              className="h-14 px-8 rounded-2xl font-bold text-base tracking-wide border shadow-sm flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: t.primaryColor,
                color: t.primaryForeground,
                borderColor: t.borderColor,
              }}
            >
              <Send className="size-5" />
              <span>{isSubmitting ? "Executing..." : "Submit Answers"}</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 3. SINGLE QUESTION STAGE
  if (!currentField) return null;

  return (
    <div
      className={`w-full max-w-2xl flex flex-col items-center ${
        isEmbedMode ? "min-h-0 py-2" : "min-h-[85vh] py-8 pb-32"
      } px-4 font-sans relative overflow-x-hidden selection:bg-zinc-500/30`}
      style={{ fontFamily: t.fontFamily }}
    >
      {/* Swipeable Question Container */}
      <div className="w-full flex-1 flex flex-col justify-center py-12 relative z-10">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={currentField.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.8}
            onDragEnd={handleDragEnd}
            className="w-full space-y-8 cursor-grab active:cursor-grabbing"
          >
            <div className="space-y-4">
              <h2
                className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight leading-[1.1] flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-3"
                style={{ color: t.textColor }}
              >
                <span>{currentField.label}</span>
                {currentField.isRequired && (
                  <span className="text-rose-500 font-bold text-3xl" aria-hidden="true">*</span>
                )}
              </h2>

              {currentField.description && (
                <p
                  className="text-base sm:text-lg font-normal leading-relaxed opacity-70 max-w-xl"
                  style={{ color: t.mutedTextColor }}
                >
                  {currentField.description}
                </p>
              )}
            </div>

            <div className="w-full pt-4 pb-2">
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
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Unified Floating HUD (Progress + Navigation) */}
      <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", bounce: 0, delay: 0.2 }}
          className="w-full max-w-lg p-2 sm:p-3 rounded-[2rem] border shadow-lg flex items-center justify-between gap-4 backdrop-blur-xl pointer-events-auto"
          style={{ 
            backgroundColor: t.isDark ? "rgba(24, 24, 27, 0.85)" : "rgba(255, 255, 255, 0.85)", 
            borderColor: t.borderColor 
          }}
        >
          <div className="flex flex-col gap-1.5 px-3 flex-1">
            <div className="flex items-center justify-between text-xs font-mono font-bold" style={{ color: t.mutedTextColor }}>
              <span className="opacity-60">{String(currentIndex + 1).padStart(2, "0")} / {String(totalQuestions).padStart(2, "0")}</span>
              <span style={{ color: t.primaryColor }}>{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", bounce: 0 }}
                className="h-full rounded-full"
                style={{ backgroundColor: t.primaryColor }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handlePrev}
              className="size-10 rounded-full flex items-center justify-center border hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              style={{ color: t.textColor, borderColor: t.borderColor }}
              aria-label="Previous Question"
            >
              <ArrowLeft className="size-4" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              className="h-10 px-5 rounded-full font-bold text-sm tracking-wide border flex items-center gap-2 cursor-pointer shadow-sm"
              style={{
                backgroundColor: t.primaryColor,
                color: t.primaryForeground,
                borderColor: "rgba(255,255,255,0.1)",
              }}
            >
              <span>{currentIndex === totalQuestions - 1 ? "Review" : "Next"}</span>
              <ArrowRight className="size-4" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
