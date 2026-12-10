"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Send,
  Edit2,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "motion/react";
import { Input } from "~/components/ui/input";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import type { ConversationalThemeProps } from "~/components/public-form/types";

export function MinimalFloatTheme({
  isEmbedMode,
  form,
  sortedFields,
  currentField,
  currentIndex,
  totalQuestions,
  progressPercent,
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
  
  const brandColor = t.primaryColor || "#ffffff";

  const [direction, setDirection] = useState(1);
  const [prevIdx, setPrevIdx] = useState(currentIndex);
  const [swipeVelocity, setSwipeVelocity] = useState(0);

  useEffect(() => {
    if (currentIndex !== prevIdx) {
      setDirection(currentIndex > prevIdx ? 1 : -1);
      setPrevIdx(currentIndex);
    }
  }, [currentIndex, prevIdx]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 40;
    const velocityThreshold = 100; // px/sec
    
    // Apple Design: Velocity handoff
    setSwipeVelocity(info.velocity.x);

    if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      handleNext();
    } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      handlePrev();
    }
  };

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
      scale: 0.95,
      filter: "blur(4px)",
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
    },
    exit: (dir: number) => ({
      zIndex: 0,
      x: dir < 0 ? 80 : -80,
      opacity: 0,
      scale: 0.95,
      filter: "blur(4px)",
    })
  };

  const springTransition = {
    type: "spring" as const,
    bounce: 0, // Apple Design: Critically damped by default
    duration: 0.45,
    velocity: swipeVelocity, // Pass release velocity directly to spring
  };

  const buttonHover = { scale: 0.98 };
  const buttonTap = { scale: 0.95 }; // Apple Design: Snappy press feedback

  // 1. WELCOME STAGE
  if (step === "WELCOME") {
    return (
      <div
        className={`w-full max-w-3xl ${isEmbedMode ? "my-2 py-4" : "my-auto py-12 sm:py-20"} px-2 sm:px-6 flex flex-col items-center text-center relative z-10 selection:bg-zinc-500/30`}
        style={{ fontFamily: t.fontFamily || "system-ui, sans-serif" }}
      >
        {/* Subtle Ambient Glow behind the card */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 blur-[100px] rounded-full pointer-events-none opacity-50"
          style={{ background: "radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, transparent 70%)" }}
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full p-5 sm:p-16 rounded-2xl sm:rounded-[2.5rem] border shadow-2xl relative overflow-hidden flex flex-col items-center"
          style={{
            backgroundColor: t.isDark ? "rgba(20, 20, 25, 0.65)" : "rgba(255, 255, 255, 0.75)",
            backdropFilter: "blur(40px) saturate(200%)",
            WebkitBackdropFilter: "blur(40px) saturate(200%)",
            borderColor: t.isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)",
            boxShadow: t.isDark 
              ? "inset 0 1px 0 rgba(255,255,255,0.15), 0 30px 60px rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.2)" 
              : "inset 0 1px 0 rgba(255,255,255,1), 0 30px 60px rgba(0,0,0,0.1), 0 0 40px rgba(0,0,0,0.05)",
            color: t.textColor,
          }}
        >
          {/* Glint Effects */}
          <div
            className="absolute top-0 left-0 right-0 h-px pointer-events-none opacity-100"
            style={{ background: `linear-gradient(90deg, transparent 0%, ${brandColor}60 20%, ${brandColor} 50%, ${brandColor}60 80%, transparent 100%)` }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-px pointer-events-none opacity-30"
            style={{ background: `linear-gradient(90deg, transparent 0%, ${brandColor}30 50%, transparent 100%)` }}
          />

         

          <div className="space-y-6 w-full max-w-2xl mx-auto mb-10">
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tighter leading-[1.05]"
            >
              {form.title}
            </motion.h1>
            {form.description && (
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="text-lg sm:text-xl font-normal max-w-lg mx-auto leading-relaxed opacity-80"
                style={{ color: t.mutedTextColor || t.textColor }}
              >
                {form.description}
              </motion.p>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:w-auto"
          >
            {totalQuestions === 0 ? (
              <div className="text-sm font-medium opacity-60" style={{ color: t.textColor }}>
                This form has no active questions.
              </div>
            ) : (
              <motion.button
                whileHover={buttonHover}
                whileTap={buttonTap}
                onClick={() => setStep("QUESTION")}
                className="w-full sm:w-auto flex items-center justify-center gap-3 h-14 sm:h-16 px-10 rounded-full font-semibold text-base sm:text-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 overflow-hidden relative group mx-auto"
                style={{
                  backgroundColor: brandColor,
                  color: t.primaryForeground || "#ffffff",
                  boxShadow: t.isDark ? "0 10px 25px -5px rgba(255,255,255,0.25), inset 0 2px 2px rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.1)" : "0 10px 25px -5px rgba(0,0,0,0.15), inset 0 2px 2px rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.1)",
                }}
              >
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-15 transition-opacity duration-300" />
                <span className="relative z-10">Start Form</span>
                <ArrowRight className="size-5 relative z-10 group-hover:translate-x-1.5 transition-transform duration-300 ease-out" />
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // 2. QUESTION STAGE
  if (step === "QUESTION" && currentField) {
    return (
      <div className={`w-full max-w-3xl flex-1 flex flex-col ${isEmbedMode ? "p-2" : "py-6 sm:py-16"} px-2 sm:px-8 relative z-10 selection:bg-zinc-500/30`} style={{ fontFamily: t.fontFamily }}>
        
        {/* Dynamic Island style progress header */}
        <div className="flex justify-center mb-8">
          <div 
            className="flex items-center gap-4 px-5 py-2.5 rounded-full backdrop-blur-xl border shadow-sm"
            style={{ 
              backgroundColor: t.isDark ? "rgba(20,20,25,0.7)" : "rgba(255,255,255,0.7)",
              borderColor: t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
              color: t.mutedTextColor
            }}
          >
            <span className="text-xs font-semibold tracking-wider uppercase">
              {currentIndex + 1} of {totalQuestions}
            </span>
            <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: brandColor }}
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center relative w-full h-full min-h-[50vh]">
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.div
              key={currentField.id}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={springTransition}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.8}
              onDragEnd={handleDragEnd}
              className="w-full absolute left-0 right-0 p-4 sm:p-12 rounded-2xl sm:rounded-[2rem] border shadow-2xl backdrop-blur-xl"
              style={{
                backgroundColor: t.isDark ? "rgba(20, 20, 25, 0.65)" : "rgba(255, 255, 255, 0.75)",
                borderColor: t.isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
                boxShadow: t.isDark ? "inset 0 1px 0 rgba(255,255,255,0.1), 0 20px 40px rgba(0,0,0,0.5)" : "inset 0 1px 0 rgba(255,255,255,1), 0 20px 40px rgba(0,0,0,0.05)",
              }}
            >
              <div 
                className="absolute top-0 left-0 right-0 h-px pointer-events-none opacity-50"
                style={{ background: `linear-gradient(90deg, transparent 0%, ${brandColor}40 20%, ${brandColor} 50%, ${brandColor}40 80%, transparent 100%)` }}
              />

              <div className="space-y-8 touch-pan-y" onPointerDown={(e) => {
                // Ensure text inputs can be clicked, but drag still works
                if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                  // allow default focus
                }
              }}>
                <FormFieldInputComponent
                  field={currentField}
                  register={register}
                  setValue={setValue}
                  watch={watch}
                  control={control}
                  errors={errors}
                  stepIndex={currentIndex}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Glass Navigation Controls */}
        <div className="mt-8 flex items-center justify-center relative z-20">
          <div 
            className="flex items-center p-1.5 rounded-full backdrop-blur-xl border shadow-lg"
            style={{ 
              backgroundColor: t.isDark ? "rgba(20,20,25,0.7)" : "rgba(255,255,255,0.8)",
              borderColor: t.isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.08)",
            }}
          >
            <motion.button
              whileTap={buttonTap}
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="size-12 rounded-full flex items-center justify-center transition-colors disabled:opacity-30 hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: t.textColor }}
            >
              <ArrowLeft className="size-5" />
            </motion.button>

            <div className="w-px h-6 opacity-20 mx-1" style={{ backgroundColor: t.textColor }} />

            <motion.button
              whileTap={buttonTap}
              type="button"
              onClick={handleNext}
              className="size-12 rounded-full flex items-center justify-center transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: t.textColor }}
            >
              <ArrowRight className="size-5" />
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  // 3. REVIEW STAGE
  if (step === "REVIEW") {
    return (
      <div
        className={`w-full max-w-2xl mx-auto flex flex-col ${isEmbedMode ? "my-2 py-4" : "my-auto py-8 sm:py-12"} px-2 sm:px-6 relative z-10 selection:bg-zinc-500/30`}
        style={{ fontFamily: t.fontFamily || "system-ui, sans-serif" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 15, scale: 0.98, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full p-4 sm:p-10 rounded-2xl sm:rounded-[2rem] border shadow-2xl backdrop-blur-xl"
          style={{
            backgroundColor: t.isDark ? "rgba(20, 20, 25, 0.65)" : "rgba(255, 255, 255, 0.75)",
            borderColor: t.isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
            boxShadow: t.isDark ? "inset 0 1px 0 rgba(255,255,255,0.1), 0 20px 40px rgba(0,0,0,0.5)" : "inset 0 1px 0 rgba(255,255,255,1), 0 20px 40px rgba(0,0,0,0.05)",
            color: t.textColor,
          }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-px pointer-events-none opacity-50"
            style={{ background: `linear-gradient(90deg, transparent 0%, ${brandColor}40 20%, ${brandColor} 50%, ${brandColor}40 80%, transparent 100%)` }}
          />

          <div className="text-center mb-10">
            <h2 className="text-3xl font-semibold tracking-tight">Review Responses</h2>
            <p className="text-sm mt-2 opacity-75 font-medium" style={{ color: t.mutedTextColor || t.textColor }}>
              Tap any answer to jump back and edit it.
            </p>
          </div>

          <div className="space-y-3 mb-10">
            {sortedFields.map((field, idx) => {
              const displayVal = getDisplayValueForReview(field);
              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.4 }}
                  key={field.id}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setStep("QUESTION");
                  }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="group p-4 sm:p-5 rounded-2xl border cursor-pointer flex items-center justify-between gap-4 backdrop-blur-md transition-colors"
                  style={{
                    backgroundColor: t.isDark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.5)",
                    borderColor: t.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-60 line-clamp-1">
                      {field.label}
                    </p>
                    <p className="text-[15px] font-medium line-clamp-2" style={{ color: t.textColor }}>
                      {typeof displayVal === 'object' && displayVal !== null 
                        ? (displayVal as { displayVal: string }).displayVal || <span className="opacity-40 italic">Empty</span>
                        : displayVal || <span className="opacity-40 italic">Empty</span>}
                    </p>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Edit2 className="size-4" style={{ color: t.mutedTextColor }} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])} className="space-y-6">
            <div className="pt-6 border-t" style={{ borderColor: t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" }}>
              <label className="inline-flex items-center gap-3 cursor-pointer group text-sm font-medium">
                <motion.div
                  whileTap={buttonTap}
                  className="relative size-5 rounded-full border flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: wantEmailCopy ? brandColor : "transparent",
                    borderColor: wantEmailCopy ? brandColor : (t.isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"),
                  }}
                >
                  <AnimatePresence>
                    {wantEmailCopy && (
                      <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}>
                        <CheckCircle2 className="size-3.5" style={{ color: t.primaryForeground || "#ffffff" }} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
                <input type="checkbox" checked={wantEmailCopy} onChange={(e) => setWantEmailCopy(e.target.checked)} className="sr-only" />
                <span className="opacity-80 group-hover:opacity-100">Send me a copy</span>
              </label>

              <AnimatePresence initial={false}>
                {wantEmailCopy && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mt-3"
                  >
                    <Input
                      type="email"
                      placeholder="Email address"
                      value={responseEmail}
                      onChange={(e) => setResponseEmail(e.target.value)}
                      required={wantEmailCopy}
                      className="w-full h-12 rounded-xl backdrop-blur-md"
                      style={{
                        backgroundColor: t.isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                        borderColor: t.isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
                        color: t.textColor,
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {renderSubmitError()}

            <motion.button
              whileHover={buttonHover}
              whileTap={buttonTap}
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 rounded-full font-semibold text-base transition-shadow flex items-center justify-center gap-2 overflow-hidden relative group"
              style={{
                backgroundColor: brandColor,
                color: t.primaryForeground || "#ffffff",
                boxShadow: t.isDark ? "0 8px 20px -6px rgba(255,255,255,0.25), inset 0 1px 1px rgba(255,255,255,0.3)" : "0 8px 20px -6px rgba(0,0,0,0.15), inset 0 1px 1px rgba(255,255,255,0.3)",
              }}
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
              {isSubmitting ? (
                <>
                  <span className="size-4.5 rounded-full border-[2.5px] border-current border-t-transparent animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <span>Submit</span>
                  <Send className="size-4 opacity-80" />
                </>
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  // 4. SUCCESS STAGE
  return (
    <div className={`w-full max-w-lg flex flex-col items-center justify-center text-center px-2 sm:px-4 ${isEmbedMode ? "py-12" : "min-h-[50vh]"} selection:bg-zinc-500/30`} style={{ fontFamily: t.fontFamily }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="p-6 sm:p-10 rounded-2xl sm:rounded-[2rem] backdrop-blur-2xl border shadow-2xl flex flex-col items-center w-full"
        style={{
          backgroundColor: t.isDark ? "rgba(20, 20, 25, 0.65)" : "rgba(255, 255, 255, 0.75)",
          borderColor: t.isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
          boxShadow: t.isDark ? "inset 0 1px 0 rgba(255,255,255,0.1), 0 20px 40px rgba(0,0,0,0.5)" : "inset 0 1px 0 rgba(255,255,255,1), 0 20px 40px rgba(0,0,0,0.05)",
        }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.4, duration: 0.6, delay: 0.2 }}
          className="size-16 rounded-full flex items-center justify-center mb-6 shadow-inner"
          style={{ backgroundColor: brandColor }}
        >
          <CheckCircle2 className="size-8" style={{ color: t.primaryForeground || "#ffffff" }} />
        </motion.div>
        
        <h2 className="text-2xl font-medium tracking-tight mb-3" style={{ color: t.textColor }}>
          Submitted Successfully
        </h2>
        <p className="text-[15px] opacity-75 font-medium leading-relaxed" style={{ color: t.mutedTextColor || t.textColor }}>
          Your response has been securely recorded. You may close this window.
        </p>
      </motion.div>
    </div>
  );
}
