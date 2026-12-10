"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Star,
  Check,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  PenTool,
  Layers,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import {
  SketchAirplaneDoodle,
  SketchCheckmarkStampDoodle,
  SketchCornerMarks,
} from "~/components/public-form/SketchPrimitives";

const NAMES = [
  "Aarav",
  "Aanya",
  "Vihaan",
  "Myra",
  "Reyansh",
  "Kiara",
  "Armaan",
  "Ishita",
  "Kabir",
  "Alina",
  "Rudra",
  "Anaya",
  "Zayn",
  "Misha",
  "Ayaan",
  "Tara",
  "Arnav",
  "Sia",
  "Kian",
  "Nyla",
  "Veer",
  "Rhea",
  "Advait",
  "Meher",
  "Neil",
  "Aisha",
  "Yuvaan",
  "Inaya",
  "Arin",
  "Zoya",
];

const getRandomIndianName = () => NAMES[Math.floor(Math.random() * NAMES.length)] ?? "Aarav";

type DemoMode = "classic" | "conversational" | "sketch";

export function HeroProductDemo() {
  const [activeMode, setActiveMode] = useState<DemoMode>("classic");

  // Form State across modes
  const [userName, setUserName] = useState("Aarav");
  const [rating, setRating] = useState(5);
  const [selectedFeature, setSelectedFeature] = useState("Custom themes");
  const [convStep, setConvStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setUserName(getRandomIndianName());
  }, []);

  const handleReset = () => {
    setIsSubmitted(false);
    setConvStep(1);
    setUserName(getRandomIndianName());
  };

  const handleModeChange = (mode: DemoMode) => {
    setActiveMode(mode);
    setIsSubmitted(false);
    setConvStep(1);
  };

  return (
    <div id="hero-demo" className="relative w-full max-w-full lg:max-w-[calc(100%+4%)]">
      {/* Form preview container */}
      <div className="relative space-y-2">
        {/* Header bar */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#131618] backdrop-blur-md shadow-xl">
          {/* Left: Label */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="size-1.5 rounded-full bg-[#D83A1E]" />
            <span className="text-[10px] sm:text-[11px] font-mono tracking-wider uppercase text-[#9A9D96] font-semibold">
              <span className="hidden sm:inline">Live Preview</span>
              <span className="sm:hidden">Live Demo</span>
            </span>
          </div>

          {/* Right: Mode Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Form Presentation Modes"
            className="flex items-center gap-0.5 p-0.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-xs shrink-0"
          >
            <button
              role="tab"
              aria-selected={activeMode === "classic"}
              onClick={() => handleModeChange("classic")}
              className={`relative px-2 sm:px-2.5 py-1 rounded-lg font-medium text-[10px] sm:text-xs transition-all duration-200 cursor-pointer min-h-[30px] flex items-center justify-center ${
                activeMode === "classic"
                  ? "text-[#F1EFEA] font-semibold shadow-xs"
                  : "text-[#9A9D96] hover:text-[#F1EFEA]"
              }`}
            >
              {activeMode === "classic" && (
                <motion.div
                  layoutId="hero-demo-mode-pill"
                  className="absolute inset-0 rounded-lg bg-[#1A1E21] border border-[rgba(241,239,234,0.12)]"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                <Layers className="size-3 text-[#9A9D96] shrink-0" />
                <span>Classic</span>
              </span>
            </button>

            <button
              role="tab"
              aria-selected={activeMode === "conversational"}
              onClick={() => handleModeChange("conversational")}
              className={`relative px-2 sm:px-2.5 py-1 rounded-lg font-medium text-[10px] sm:text-xs transition-all duration-200 cursor-pointer min-h-[30px] flex items-center justify-center ${
                activeMode === "conversational"
                  ? "text-[#F1EFEA] font-semibold shadow-xs"
                  : "text-[#9A9D96] hover:text-[#F1EFEA]"
              }`}
            >
              {activeMode === "conversational" && (
                <motion.div
                  layoutId="hero-demo-mode-pill"
                  className="absolute inset-0 rounded-lg bg-[#1A1E21] border border-[rgba(241,239,234,0.12)]"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                <MessageSquare className="size-3 text-[#9A9D96] shrink-0" />
                <span>Step Flow</span>
              </span>
            </button>

            <button
              role="tab"
              aria-selected={activeMode === "sketch"}
              onClick={() => handleModeChange("sketch")}
              className={`relative px-2 sm:px-2.5 py-1 rounded-lg font-medium text-[10px] sm:text-xs transition-all duration-200 cursor-pointer min-h-[30px] flex items-center justify-center ${
                activeMode === "sketch"
                  ? "text-[#F1EFEA] font-semibold shadow-xs"
                  : "text-[#9A9D96] hover:text-[#F1EFEA]"
              }`}
            >
              {activeMode === "sketch" && (
                <motion.div
                  layoutId="hero-demo-mode-pill"
                  className="absolute inset-0 rounded-lg bg-[#1A1E21] border border-[rgba(241,239,234,0.12)]"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                <PenTool className="size-3 text-[#E5A93C] shrink-0" />
                <span>Sketch</span>
              </span>
            </button>
          </div>
        </div>

        {/* Live form preview */}
        <div className="relative w-full min-h-[340px] sm:min-h-[380px] lg:min-h-[400px] overflow-hidden rounded-[20px] border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.16)] bg-[#0D0F10] shadow-2xl transition-colors duration-300 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {/* ========================================================
                MODE 1: CLASSIC
               ======================================================== */}
            {activeMode === "classic" && (
              <motion.div
                key="classic"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="w-full h-full p-3.5 sm:p-5 lg:p-6 flex flex-col justify-between"
              >
                {!isSubmitted ? (
                  <div className="space-y-3 sm:space-y-4">
                    {/* Header */}
                    <div className="space-y-0.5 pb-2 border-b border-[rgba(241,239,234,0.08)]">
                      <h3 className="text-sm sm:text-base lg:text-lg font-bold text-[#F1EFEA] tracking-tight">
                        Design Review
                      </h3>
                      <p className="text-[10px] sm:text-xs text-[#9A9D96]">Share your initial impressions.</p>
                    </div>

                    {/* Field 1: Name Input (16px base font on mobile prevents Safari auto-zoom) */}
                    <div className="space-y-1">
                      <label htmlFor="hero-demo-name" className="text-xs font-medium text-[#9A9D96] flex items-center justify-between">
                        <span>Your name</span>
                        <span className="text-[10px] text-[#626660] font-mono">Required</span>
                      </label>
                      <input
                        id="hero-demo-name"
                        name="userName"
                        autoComplete="name"
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="e.g. Aarav"
                        className="w-full h-10 sm:h-9.5 px-3.5 text-base sm:text-sm rounded-xl bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] placeholder:text-[#626660] focus:outline-none focus:border-[rgba(241,239,234,0.3)] focus:ring-1 focus:ring-white/10 transition-all"
                      />
                    </div>

                    {/* Field 2: Interactive Rating */}
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-[#9A9D96] flex items-center justify-between">
                        <span>How important is custom styling?</span>
                        <span className="text-[10px] sm:text-[11px] text-[#E5A93C] font-mono font-semibold">
                          {rating} / 5 Stars
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            aria-label={`Rate ${star} out of 5 stars`}
                            onClick={() => setRating(star)}
                            className={`p-2 sm:p-2 rounded-xl border transition-all cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center ${
                              star <= rating
                                ? "bg-[#22272B] border-[#E5A93C]/40 text-[#E5A93C] shadow-xs"
                                : "bg-[#1A1E21] border-[rgba(241,239,234,0.06)] text-[#626660] hover:text-[#9A9D96]"
                            }`}
                          >
                            <Star className="size-4 fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Field 3: Feature Choice Chips */}
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-[#9A9D96]">
                        Primary requirement
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {["Bespoke themes", "Step-by-step slider", "Branching logic"].map(
                          (feat) => {
                            const active = selectedFeature === feat;
                            return (
                              <button
                                key={feat}
                                type="button"
                                onClick={() => setSelectedFeature(feat)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer min-h-[38px] ${
                                  active
                                    ? "bg-[#F1EFEA] text-[#0D0F10] border-[#F1EFEA] font-bold shadow-[0_2px_8px_rgba(241,239,234,0.15)]"
                                    : "bg-[#22272B] border-[rgba(241,239,234,0.08)] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#2A3035]"
                                }`}
                              >
                                {feat}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-0.5 sm:pt-1">
                      <button
                        type="button"
                        onClick={() => setIsSubmitted(true)}
                        className="w-full h-10 sm:h-9.5 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-[#FFFFFF] transition-all shadow-[0_4px_16px_rgba(241,239,234,0.15)] active:scale-[0.98] cursor-pointer"
                      >
                        <span>Submit Response</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Success State */
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-8">
                    <div className="size-12 rounded-full border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-400 shadow-[0_0_24px_rgba(34,197,94,0.2)]">
                      <CheckCircle2 className="size-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-[#F1EFEA]">Submission Received</h4>
                      <p className="text-xs text-[#9A9D96] max-w-xs">
                        Thank you, <strong className="text-[#F1EFEA]">{userName}</strong>. This entry was recorded in real time.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] text-xs font-medium text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] transition-all cursor-pointer min-h-[40px]"
                    >
                      <RotateCcw className="size-3" />
                      <span>Reset Live Demo</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* ========================================================
                MODE 2: CONVERSATIONAL
               ======================================================== */}
            {activeMode === "conversational" && (
              <motion.div
                key="conversational"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="w-full h-full p-4 sm:p-5 flex flex-col justify-between"
              >
                {/* Step Progress Top Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#9A9D96]">
                    <span className="flex items-center gap-1.5 text-[#D83A1E] font-bold">
                      <Sparkles className="size-3" />
                      Step {convStep} of 3
                    </span>
                    <span>
                      {convStep === 1 ? "33%" : convStep === 2 ? "66%" : "100%"} completed
                    </span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[#1A1E21] overflow-hidden">
                    <motion.div
                      className="h-full bg-[#F1EFEA] rounded-full"
                      initial={{ width: "33%" }}
                      animate={{ width: `${(convStep / 3) * 100}%` }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Question Screen */}
                {!isSubmitted ? (
                  <div className="my-auto py-3 space-y-3.5">
                    {convStep === 1 && (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-2.5"
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-mono font-bold text-[#D83A1E]">01 →</span>
                          <label htmlFor="hero-conv-name" className="block text-base sm:text-lg font-extrabold text-[#F1EFEA] tracking-tight">
                            What is your name?
                          </label>
                          <p className="text-[11px] sm:text-xs text-[#9A9D96]">
                            We will personalize the rest of this preview.
                          </p>
                        </div>
                        <input
                          id="hero-conv-name"
                          name="userName"
                          autoComplete="name"
                          type="text"
                          autoFocus
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="Type your answer..."
                          className="w-full h-10 sm:h-9.5 px-3.5 text-base sm:text-sm font-medium rounded-xl bg-[#22272B] border-b-2 border-[#F1EFEA] text-[#F1EFEA] placeholder:text-[#626660] focus:outline-none transition-all"
                        />
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setConvStep(2)}
                            className="h-9 sm:h-8 px-4 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs flex items-center gap-1.5 hover:bg-[#FFFFFF] transition-all cursor-pointer shadow-[0_4px_12px_rgba(241,239,234,0.15)] min-h-[38px]"
                          >
                            <span>OK</span>
                            <Check className="size-3.5" />
                          </button>
                          <span className="text-[10px] text-[#626660] font-mono">
                            Press{" "}
                            <kbd className="px-1 py-0.5 rounded bg-[#22272B] text-[#9A9D96] text-[9px]">
                              Enter ↵
                            </kbd>
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {convStep === 2 && (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-2.5"
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-mono font-bold text-[#D83A1E]">02 →</span>
                          <h3 className="text-base sm:text-lg font-extrabold text-[#F1EFEA] tracking-tight">
                            How important is custom form styling?
                          </h3>
                        </div>
                        <div className="grid grid-cols-5 gap-1 sm:gap-1.5 pt-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => {
                                setRating(n);
                                setConvStep(3);
                              }}
                              className={`h-10 sm:h-10 rounded-xl border text-xs sm:text-sm font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer min-h-[42px] ${
                                rating === n
                                  ? "bg-[#F1EFEA] border-[#F1EFEA] text-[#0D0F10] shadow-[0_0_16px_rgba(241,239,234,0.2)]"
                                  : "bg-[#22272B] border-[rgba(241,239,234,0.08)] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#2A3035]"
                              }`}
                            >
                              <span>{n}</span>
                              <span className="text-[8px] font-normal opacity-60">
                                {n === 5 ? "Critical" : ""}
                              </span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {convStep === 3 && (
                      <motion.div
                        key="step3"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-2.5"
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-mono font-bold text-[#D83A1E]">03 →</span>
                          <h3 className="text-base sm:text-lg font-extrabold text-[#F1EFEA] tracking-tight">
                            What kind of forms are you building?
                          </h3>
                        </div>
                        <div className="space-y-2">
                          {[
                            { key: "A", title: "Client intake & onboarding" },
                            { key: "B", title: "Product feedback & surveys" },
                            { key: "C", title: "Waitlists & event registrations" },
                          ].map((item) => (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => {
                                setSelectedFeature(item.title);
                                setIsSubmitted(true);
                              }}
                              className="w-full p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] hover:border-[rgba(241,239,234,0.25)] hover:bg-[#22272B] text-left flex items-center justify-between transition-all cursor-pointer group min-h-[44px]"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="size-5 rounded-md bg-[#F1EFEA]/10 text-[10px] font-mono font-bold flex items-center justify-center text-[#9A9D96] group-hover:bg-[#F1EFEA] group-hover:text-[#0D0F10] transition-colors">
                                  {item.key}
                                </span>
                                <span className="text-xs font-medium text-[#F1EFEA]">
                                  {item.title}
                                </span>
                              </div>
                              <ChevronRight className="size-3.5 text-[#626660] group-hover:text-[#F1EFEA] transition-colors" />
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                ) : (
                  /* Conversational Completion State */
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-8">
                    <div className="size-12 rounded-full border border-[rgba(241,239,234,0.2)] bg-[#1A1E21] flex items-center justify-center text-[#F1EFEA] shadow-[0_0_24px_rgba(241,239,234,0.15)]">
                      <Sparkles className="size-6 text-[#D83A1E]" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-[#F1EFEA]">Preview Complete</h4>
                      <p className="text-xs text-[#9A9D96] max-w-xs">
                        Step-by-step forms keep respondents focused on one prompt at a time.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] text-xs font-medium text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] transition-all cursor-pointer"
                    >
                      <RotateCcw className="size-3" />
                      <span>Restart</span>
                    </button>
                  </div>
                )}

                {/* Bottom Step Navigation Bar */}
                <div className="pt-3 border-t border-[rgba(241,239,234,0.06)] flex items-center justify-between text-xs text-[#9A9D96]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={convStep === 1 || isSubmitted}
                      onClick={() => setConvStep((prev) => Math.max(1, prev - 1))}
                      className="p-1 rounded-lg border border-[rgba(241,239,234,0.06)] bg-[#1A1E21] hover:bg-[#22272B] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed text-[#9A9D96]"
                      aria-label="Previous step"
                    >
                      <ArrowLeft className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={convStep === 3 || isSubmitted}
                      onClick={() => setConvStep((prev) => Math.min(3, prev + 1))}
                      className="p-1 rounded-lg border border-[rgba(241,239,234,0.06)] bg-[#1A1E21] hover:bg-[#22272B] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed text-[#9A9D96]"
                      aria-label="Next step"
                    >
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ========================================================
                MODE 3: SKETCHBOOK
               ======================================================== */}
            {activeMode === "sketch" && (
              <motion.div
                key="sketch"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="relative w-full h-full p-4 sm:p-6 lg:p-7 flex flex-col justify-between bg-[#FDFBF7] text-[#1C1917] border-[1.75px] border-[#24201D] rounded-2xl shadow-[2px_3px_0px_rgba(36,32,29,0.06)] select-none font-sans"
              >
                <SketchCornerMarks />

                {!isSubmitted ? (
                  <div className="relative z-10 space-y-3 sm:space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 pb-2.5 border-b border-[#24201D]/15">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#57534E]">
                          DRAFT v1.0 • PAPER PROTOTYPE
                        </span>
                        <h3
                          className="text-lg sm:text-2xl font-bold tracking-tight text-[#1C1917] mt-0.5"
                          style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                        >
                          Studio Sketch
                        </h3>
                        <p className="text-[11px] sm:text-xs text-[#57534E]">
                          Hand-drawn graphite styling for human, friendly forms.
                        </p>
                      </div>
                      <SketchAirplaneDoodle className="mt-0.5 shrink-0" />
                    </div>

                    {/* Field 1: Hand-Drawn Name */}
                    <div className="space-y-1">
                      <label htmlFor="hero-sketch-name" className="text-xs sm:text-sm font-medium text-[#1C1917] flex items-center justify-between">
                        <span>1. Your name</span>
                      </label>
                      <div className="relative">
                        <input
                          id="hero-sketch-name"
                          name="userName"
                          autoComplete="name"
                          type="text"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="Write your name..."
                          className="w-full h-10 px-3 text-sm sm:text-base bg-white border-[1.5px] border-[#24201D]/75 rounded-xl text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none focus:border-[#1C1917] focus:ring-2 focus:ring-[#2563EB]/20"
                        />
                      </div>
                    </div>

                    {/* Field 2: Hand-drawn Rating Doodles */}
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-medium text-[#1C1917] flex items-center justify-between">
                        <span>2. Rate the sketch aesthetic</span>
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className={`size-8 sm:size-9 rounded-lg border flex items-center justify-center text-sm sm:text-base font-bold transition-transform hover:scale-110 cursor-pointer min-h-[36px] min-w-[36px] ${
                              star <= rating
                                ? "bg-[#FEF3C7] text-[#D97706] border-[#24201D] shadow-[1px_1px_0px_#24201D]"
                                : "bg-white text-[#8C857B] border-[#24201D]/40"
                            }`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-1 sm:pt-2">
                      <button
                        type="button"
                        onClick={() => setIsSubmitted(true)}
                        className="w-full h-10.5 sm:h-11 rounded-xl bg-[#1C1917] text-white font-medium text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-[#2B2623] transition-all shadow-[2px_2px_0px_rgba(36,32,29,0.15)] active:translate-y-0.5 active:shadow-none cursor-pointer border-[1.5px] border-[#1C1917] min-h-[44px]"
                      >
                        <span>Submit sketch →</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Sketch Success State */
                  <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center space-y-3 py-6">
                    <SketchCheckmarkStampDoodle className="w-14 h-14" />
                    <div className="space-y-0.5">
                      <h4
                        className="text-xl font-bold text-[#1C1917]"
                        style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                      >
                        You&apos;re all set!
                      </h4>
                      <p className="text-xs text-[#57534E]">
                        Hand-drawn graphite borders, paper textures, and corner marks.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-1.5 rounded-xl border border-[#24201D] bg-white text-xs font-medium text-[#1C1917] shadow-[1px_1px_0px_#24201D] hover:bg-[#F9F6F0] transition-all cursor-pointer"
                    >
                      <span>Draw Another ↺</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
