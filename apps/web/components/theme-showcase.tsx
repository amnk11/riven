"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Layers,
  MessageSquare,
  Sparkles,
  Star,
  Check,
  ArrowRight,
  ArrowLeft,
  Terminal,
  ChevronRight,
  RotateCcw,
  User,
} from "lucide-react";
import {
  SketchCard,
  SketchButton,
  SketchBackButton,
  SketchInputFrame,
  SketchCardFrame,
  SketchPencilProgress,
  SketchAirplaneDoodle,
  SketchCheckmarkStampDoodle,
  SketchMountainFlagDoodle,
} from "~/components/public-form/SketchPrimitives";
import {
  NeoButton,
  NeoChoiceCard,
  NeoInputFrame,
} from "~/components/public-form/NeoBrutalistPrimitives";

type ModeId = "classic" | "conversational";

interface TemplateMeta {
  id: string;
  name: string;
  category: string;
  tagline: string;
  badge: string;
  accentColor: string;
  typography: string;
  surfaceMode: string;
}

const CLASSIC_TEMPLATES: TemplateMeta[] = [
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    category: "SaaS & Studio",
    tagline: "Clean borders, disciplined whitespace, and balanced typography.",
    badge: "Linear / Stripe",
    accentColor: "#18181B",
    typography: "Manrope Display",
    surfaceMode: "Single-Page Multi-Field",
  },
  {
    id: "neo-brutalist",
    name: "Neo-Brutalist",
    category: "High Contrast",
    tagline: "High-contrast black borders, hard offset shadows, and vibrant yellow accents.",
    badge: "NeoBrutalism",
    accentColor: "#FFDC58",
    typography: "Manrope Bold",
    surfaceMode: "Neo Paper Card",
  },
  {
    id: "sketch",
    name: "Sketchbook",
    category: "Paper Prototype",
    tagline: "Natural warm paper sheets, graphite ink borders, corner hatch marks, and hand-drawn doodles.",
    badge: "Paper Prototype",
    accentColor: "#24201D",
    typography: "Patrick Hand × Modern Sans",
    surfaceMode: "Crisp Paper Card",
  },
  {
    id: "corporate",
    name: "Corporate Boxed",
    category: "Enterprise & HR",
    tagline: "Structured boxed cards, clean dividers, and high-contrast accessible formatting.",
    badge: "Enterprise Clean",
    accentColor: "#18181B",
    typography: "Inter / System Sans",
    surfaceMode: "Structured Boxed Layout",
  },
];

const CONVERSATIONAL_TEMPLATES: TemplateMeta[] = [
  {
    id: "neo-brutalist",
    name: "Neo-Brutalist",
    category: "High-Contrast Flow",
    tagline: "High-contrast step cards, tactile button states, and hard offset shadows.",
    badge: "NeoBrutalism",
    accentColor: "#FFDC58",
    typography: "Manrope Bold",
    surfaceMode: "1 Question / Screen",
  },
  {
    id: "typeform-modern",
    name: "Centered Focus",
    category: "High-Focus Flow",
    tagline: "Centered focus slider with animated progress indicators and keyboard shortcuts.",
    badge: "Typeform / Tally",
    accentColor: "#18181B",
    typography: "Manrope Display",
    surfaceMode: "1 Question / Screen",
  },
  {
    id: "sketch",
    name: "Sketchbook",
    category: "Paper Flow",
    tagline: "Designer sketchbook interview flow with coffee cup welcome, pencil scribble progress, and review checklist.",
    badge: "Paper Prototype",
    accentColor: "#24201D",
    typography: "Patrick Hand × Modern Sans",
    surfaceMode: "Pencil Step Flow",
  },
  {
    id: "minimal-float",
    name: "Aerial Atmospheric",
    category: "Editorial × Japanese Ma × Y2K",
    tagline:
      "Suspended translucent glass card with display serif typography and celestial accents.",
    badge: "Aerial",
    accentColor: "#F1EFEA",
    typography: "Newsreader × Plus Jakarta",
    surfaceMode: "Floating Aerostat Card",
  },
  {
    id: "dark-command",
    name: "Developer Terminal",
    category: "Git Bash Shell",
    tagline: "Monospace CLI aesthetic with colored terminal prompts and sequential command inputs.",
    badge: "Git Bash CLI",
    accentColor: "#22c55e",
    typography: "Geist Mono",
    surfaceMode: "Terminal Shell Flow",
  },
];

const NAMES = [
  "Aarav",
  "Ananya",
  "Rohan",
  "Diya",
  "Ishaan",
  "Priya",
  "Kabir",
  "Sneha",
  "Aditya",
  "Meera",
  "Vikram",
  "Tanvi",
  "Arjun",
  "Rhea",
  "Siddharth",
  "Pooja",
  "Aryan",
  "Neha",
  "Varun",
  "Kavya",
  "Dev",
  "Shreya",
];

const getRandomIndianName = () => NAMES[Math.floor(Math.random() * NAMES.length)] ?? "Aarav";

export function MasterFormCanvas() {
  const [activeMode, setActiveMode] = useState<ModeId>("classic");
  const [selectedClassicTemplate, setSelectedClassicTemplate] = useState<string>("modern-minimal");
  const [selectedConvTemplate, setSelectedConvTemplate] = useState<string>("typeform-modern");

  // Form State
  const [userName, setUserName] = useState("Aarav");
  const [selectedOption, setSelectedOption] = useState("Feedback form");
  const [rating, setRating] = useState(5);
  const [convStep, setConvStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setUserName(getRandomIndianName());
  }, []);

  const activeTemplateList =
    activeMode === "classic" ? CLASSIC_TEMPLATES : CONVERSATIONAL_TEMPLATES;
  const currentTemplateId =
    activeMode === "classic" ? selectedClassicTemplate : selectedConvTemplate;

  const currentTemplate: TemplateMeta =
    activeTemplateList.find((t) => t.id === currentTemplateId) ??
    (activeTemplateList[0] as TemplateMeta);

  const handleTemplateSelect = (id: string) => {
    if (activeMode === "classic") {
      setSelectedClassicTemplate(id);
    } else {
      setSelectedConvTemplate(id);
    }
  };

  const handleModeChange = (mode: ModeId) => {
    setActiveMode(mode);
    setIsSubmitted(false);
    setConvStep(1);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setConvStep(1);
    setUserName(getRandomIndianName());
  };

  return (
    <section id="themes" className="relative w-full overflow-hidden py-20 md:py-36">
      <div className="relative z-10 mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 xl:px-12">
        {/* Section header */}
        <div className="max-w-4xl space-y-4">
          <h2 className="text-2xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] sm:leading-[1.04] tracking-[-0.04em] text-[#F1EFEA]">
            Every form deserves
            <br className="hidden sm:inline" />
            <span className="text-[#9A9D96] font-normal"> an aesthetic.</span>
          </h2>
          <p className="mt-2 sm:mt-4 max-w-2xl text-xs sm:text-base lg:text-lg leading-relaxed text-[#9A9D96]">
            Instead of another boring form, choose an aesthetic one. We can’t fix your fashion
            sense, but we can provide you classic full-page layouts and conversational, step-by-step
            flows across 9 handcrafted visual themes.
          </p>
        </div>

        {/* Controls */}
        <div className="mt-8 sm:mt-12 md:mt-14 space-y-3.5 sm:space-y-4">
          {/* Mode switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              className="flex items-center gap-1 p-1 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618] backdrop-blur-md w-full sm:w-auto"
            >
              <button
                role="tab"
                type="button"
                aria-selected={activeMode === "classic"}
                onClick={() => handleModeChange("classic")}
                className={`relative flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 min-h-[38px] ${
                  activeMode === "classic"
                    ? "text-[#F1EFEA]"
                    : "text-[#9A9D96] hover:text-[#F1EFEA]"
                }`}
              >
                {activeMode === "classic" && (
                  <motion.div
                    layoutId="canvas-mode-pill"
                    className="absolute inset-0 rounded-xl bg-[#1A1E21] border border-[rgba(241,239,234,0.14)] shadow-xs"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <Layers className="size-4 relative z-10 text-[#9A9D96] shrink-0" />
                <span className="relative z-10 whitespace-nowrap">Classic</span>
              </button>

              <button
                role="tab"
                type="button"
                aria-selected={activeMode === "conversational"}
                onClick={() => handleModeChange("conversational")}
                className={`relative flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 min-h-[38px] ${
                  activeMode === "conversational"
                    ? "text-[#F1EFEA]"
                    : "text-[#9A9D96] hover:text-[#F1EFEA]"
                }`}
              >
                {activeMode === "conversational" && (
                  <motion.div
                    layoutId="canvas-mode-pill"
                    className="absolute inset-0 rounded-xl bg-[#1A1E21] border border-[rgba(241,239,234,0.14)] shadow-xs"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <MessageSquare className="size-4 relative z-10 text-[#9A9D96] shrink-0" />
                <span className="relative z-10 whitespace-nowrap">Step by Step</span>
              </button>
            </div>

            {/* Active preset */}
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#9A9D96]">
              <span className="size-1.5 rounded-full bg-[#D83A1E]" />
              <span>Active:</span>
              <span className="text-[#F1EFEA] font-semibold">{currentTemplate.name}</span>
            </div>
          </div>

          {/* Theme selector */}
          <div className="flex items-center gap-2 overflow-x-auto w-full pb-2 pt-0.5 scrollbar-none snap-x snap-mandatory touch-pan-x">
            {activeTemplateList.map((tpl) => {
              const isSelected = currentTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleTemplateSelect(tpl.id)}
                  className={`relative shrink-0 snap-start flex items-center gap-2.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer min-h-[40px] ${
                    isSelected
                      ? "text-[#F1EFEA] bg-[#1A1E21] border border-[rgba(241,239,234,0.22)] shadow-md font-semibold"
                      : "text-[#9A9D96] bg-[#131618] border border-[rgba(241,239,234,0.07)] hover:text-[#F1EFEA] hover:bg-[#1A1E21] hover:border-[rgba(241,239,234,0.14)]"
                  }`}
                >
                  <span
                    className="size-2 rounded-full shrink-0"
                    style={{ backgroundColor: tpl.accentColor }}
                  />
                  <span className="whitespace-nowrap">{tpl.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form preview grid */}
        <div className="mt-8 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Theme details (ordered 2nd on mobile) */}
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-5 sm:space-y-6">
            <div className="space-y-2.5 sm:space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#D83A1E] font-bold">
                  {currentTemplate.category}
                </span>
                <span className="text-[#626660]">•</span>
                <span className="text-xs font-mono text-[#9A9D96]">
                  {activeMode === "classic" ? "Full page" : "One question at a time"}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#F1EFEA] tracking-tight">
                {currentTemplate.name}
              </h3>

              <p className="text-xs sm:text-sm leading-relaxed text-[#9A9D96]">
                {currentTemplate.tagline}
              </p>
            </div>

            {/* Theme specs */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
              <div className="p-3 sm:p-4 rounded-xl border border-[rgba(241,239,234,0.07)] border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] shadow-xs">
                <span className="text-[10px] uppercase font-mono text-[#626660] block">Font</span>
                <span className="text-xs font-semibold text-[#F1EFEA] mt-0.5 sm:mt-1 block">
                  {currentTemplate.typography}
                </span>
              </div>

              <div className="p-3 sm:p-4 rounded-xl border border-[rgba(241,239,234,0.07)] border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] shadow-xs">
                <span className="text-[10px] uppercase font-mono text-[#626660] block">Layout</span>
                <span className="text-xs font-semibold text-[#F1EFEA] mt-0.5 sm:mt-1 block">
                  {currentTemplate.surfaceMode}
                </span>
              </div>
            </div>

            {/* Feature note */}
            <div className="p-3 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.07)] bg-[#1A1E21]/60 flex items-center justify-between text-xs text-[#9A9D96]">
              <span className="flex items-center gap-2">
                <Sparkles className="size-4 text-amber-400" />
                <span>No custom CSS needed</span>
              </span>
            </div>
          </div>

          {/* Right: Live form preview (ordered 1st on mobile) */}
          <div className="order-1 lg:order-2 lg:col-span-7 relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {/* ============================================================
                  CLASSIC MODE
                  ============================================================ */}
              {activeMode === "classic" && (
                <motion.div
                  key={`classic-${currentTemplateId}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="w-full flex justify-center"
                >
                  {/* 1. Modern Minimal */}
                  {currentTemplateId === "modern-minimal" && (
                    <div className="w-full rounded-2xl border border-zinc-200 bg-white p-4 sm:p-8 text-zinc-900 font-sans space-y-4 sm:space-y-5 shadow-xl">
                      <div className="space-y-1 pb-2.5 sm:pb-3 border-b border-zinc-100">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#D83A1E] font-semibold">
                          PROJECT INTAKE
                        </span>
                        <h4 className="text-base sm:text-lg font-bold text-zinc-900">
                          Quick Feedback
                        </h4>
                        <p className="text-[11px] sm:text-xs text-zinc-500">How was it?</p>
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="theme-minimal-name" className="text-xs font-medium text-zinc-700 flex items-center justify-between">
                          <span>Name</span>
                          <span className="text-[10px] text-zinc-400 font-mono">Required</span>
                        </label>
                        <input
                          id="theme-minimal-name"
                          name="userName"
                          autoComplete="name"
                          type="text"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          className="w-full h-10 sm:h-9.5 px-3.5 text-base sm:text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/20 transition-all"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-zinc-700">
                          What is this for?
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {["Feedback form", "Signup flow", "Survey"].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setSelectedOption(opt)}
                              className={`py-2.5 sm:py-2 px-3 sm:px-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer min-h-[38px] ${
                                selectedOption === opt
                                  ? "bg-zinc-900 text-white border-zinc-900 font-semibold shadow-xs"
                                  : "bg-zinc-50 border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-zinc-700 flex items-center justify-between">
                          <span>How important is design?</span>
                          <span className="font-mono text-[11px] text-amber-500 font-semibold">
                            {rating} / 5 Stars
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setRating(s)}
                              className={`p-2 rounded-lg border transition-all cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center ${
                                s <= rating
                                  ? "bg-amber-50 border-amber-200 text-amber-500"
                                  : "bg-zinc-50 border-zinc-200 text-zinc-300 hover:text-zinc-500"
                              }`}
                            >
                              <Star className="size-4 fill-current" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsSubmitted(true)}
                        className="w-full h-10.5 sm:h-10 rounded-xl bg-zinc-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all cursor-pointer shadow-md min-h-[42px]"
                      >
                        <span>Submit</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  )}

                  {/* 2. Neo-Brutalist */}
                  {currentTemplateId === "neo-brutalist" && (
                    <div className="w-full max-w-xl flex justify-center">
                      <div className="w-full bg-[#F5F1E8] border-[3px] border-black rounded-none shadow-[8px_8px_0px_0px_#000000] text-black">
                        <div className="p-4 sm:p-5 border-b-[2.5px] border-black flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-lg tracking-tighter">RIVEN</span>
                            <div className="size-2.5 bg-black" />
                          </div>
                          <span className="text-[10px] font-mono font-black uppercase tracking-widest border-b border-black">
                            FORM 01 / 03
                          </span>
                        </div>

                        <div className="p-5 sm:p-7 space-y-4">
                          <div className="space-y-1">
                            <h4 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black leading-none">
                              PROJECT INTAKE
                            </h4>
                            <p className="text-xs font-mono text-zinc-700">
                              {"// Provide your project specifications."}
                            </p>
                          </div>

                          <div className="space-y-1 pt-1">
                            <label htmlFor="theme-neo-name" className="text-xs font-mono font-black uppercase tracking-widest text-black flex items-center justify-between">
                              <span>■ YOUR NAME</span>
                              <span className="text-red-600 font-black">*</span>
                            </label>
                            <input
                              id="theme-neo-name"
                              name="userName"
                              autoComplete="name"
                              type="text"
                              value={userName}
                              onChange={(e) => setUserName(e.target.value)}
                              className="w-full h-11 px-3.5 text-sm font-mono font-semibold rounded-none border-[2.5px] border-black bg-white text-black placeholder:text-zinc-500 shadow-[3px_3px_0px_0px_#000] focus:shadow-[4px_4px_0px_0px_#FFDC58] focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="text-xs font-mono font-black uppercase tracking-widest text-black">
                              ■ PURPOSE
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {["Feedback form", "Signup flow", "Survey"].map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setSelectedOption(opt)}
                                  className={`py-2 px-2 rounded-none text-xs font-mono font-bold border-[2px] border-black text-center transition-all cursor-pointer ${
                                    selectedOption === opt
                                      ? "bg-[#FFDC58] text-black shadow-[2px_2px_0px_0px_#000] translate-x-0.5 translate-y-0.5"
                                      : "bg-white text-black hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_#000] shadow-[2px_2px_0px_0px_#000]"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="text-xs font-mono font-black uppercase tracking-widest text-black flex items-center justify-between">
                              <span>■ DESIGN RATING</span>
                              <span className="text-xs font-mono font-black">{rating} / 5</span>
                            </div>
                            <div className="flex gap-2">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setRating(s)}
                                  className={`size-9 rounded-none border-[2px] border-black flex items-center justify-center transition-all cursor-pointer ${
                                    s <= rating
                                      ? "bg-[#FFDC58] shadow-[2px_2px_0px_0px_#000] translate-x-0.5 translate-y-0.5"
                                      : "bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_#000] shadow-[2px_2px_0px_0px_#000]"
                                  }`}
                                >
                                  <Star
                                    className={`size-4.5 ${s <= rating ? "fill-black text-black" : "text-black"}`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          <NeoButton
                            type="button"
                            onClick={() => setIsSubmitted(true)}
                            className="w-full h-12 text-xs sm:text-sm font-black"
                            icon={<ArrowRight className="size-4 stroke-[3]" />}
                          >
                            SUBMIT SPECIFICATION ↵
                          </NeoButton>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. Sketchbook */}
                  {currentTemplateId === "sketch" && (
                    <div className="w-full max-w-xl flex justify-center">
                      <SketchCard
                        surfaceBg="#FDFBF7"
                        borderColor="#24201D"
                        className="p-5 sm:p-7 space-y-4"
                      >
                        {!isSubmitted ? (
                          <>
                            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#24201D]/15">
                              <div>
                                <div className="text-[10px] sm:text-xs font-mono uppercase tracking-wider text-[#57534E]">
                                  DRAFT v1.0 • PAPER PROTOTYPE
                                </div>
                                <h4
                                  className="text-xl sm:text-2xl font-bold text-[#1C1917] mt-0.5"
                                  style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                                >
                                  Quick Feedback
                                </h4>
                              </div>
                              <SketchAirplaneDoodle className="mt-0.5" />
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="theme-sketch-name" className="text-xs sm:text-sm font-medium text-[#1C1917] block">
                                1. What&apos;s your name?
                              </label>
                              <SketchInputFrame>
                                <input
                                  id="theme-sketch-name"
                                  name="userName"
                                  autoComplete="name"
                                  type="text"
                                  value={userName}
                                  onChange={(e) => setUserName(e.target.value)}
                                  className="w-full h-10 px-3 text-sm sm:text-base bg-transparent text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none"
                                />
                              </SketchInputFrame>
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-xs sm:text-sm font-medium text-[#1C1917]">
                                2. What&apos;s this about?
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {["Feedback form", "Signup flow", "Survey"].map((opt) => (
                                  <SketchCardFrame
                                    key={opt}
                                    isSelected={selectedOption === opt}
                                    onClick={() => setSelectedOption(opt)}
                                    className="cursor-pointer text-center py-2 sm:py-1.5"
                                  >
                                    <span className="text-xs font-medium block">{opt}</span>
                                  </SketchCardFrame>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-xs sm:text-sm font-medium text-[#1C1917] flex items-center justify-between">
                                <span>3. How did it go?</span>
                                <span className="text-xs font-mono text-[#57534E]">{rating} of 5 Stars</span>
                              </div>
                              <div className="flex items-center gap-1.5 sm:gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`size-8 sm:size-9 rounded-lg border border-[#24201D] flex items-center justify-center text-sm sm:text-base transition-transform hover:scale-110 cursor-pointer min-h-[36px] min-w-[36px] ${
                                      star <= rating
                                        ? "bg-[#FEF3C7] text-[#D97706] shadow-[1px_1px_0px_#24201D]"
                                        : "bg-white text-[#8C857B]"
                                    }`}
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="pt-2 flex justify-end">
                              <SketchButton
                                type="button"
                                onClick={() => setIsSubmitted(true)}
                                className="w-full sm:w-auto"
                              >
                                Submit →
                              </SketchButton>
                            </div>
                          </>
                        ) : (
                          <div className="py-6 text-center space-y-3">
                            <SketchCheckmarkStampDoodle className="w-16 h-16" />
                            <h4
                              className="text-xl sm:text-2xl font-bold text-[#1C1917]"
                              style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                            >
                              You&apos;re all set!
                            </h4>
                            <p className="text-xs sm:text-sm text-[#57534E]">
                              Thanks for checking out the hand-drawn sketchbook design.
                            </p>
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={handleReset}
                                className="text-xs font-medium text-[#1C1917] hover:underline cursor-pointer"
                              >
                                Restart form ↺
                              </button>
                            </div>
                          </div>
                        )}
                      </SketchCard>
                    </div>
                  )}

                  {/* 4. Corporate */}
                  {currentTemplateId === "corporate" && (
                    <div className="w-full rounded-xl border-2 border-zinc-800 bg-[#121215] p-4 sm:p-8 text-zinc-200 font-sans space-y-4 sm:space-y-5 shadow-lg">
                      <div className="space-y-1 pb-2.5 sm:pb-3 border-b-2 border-zinc-800">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold">
                          ENTERPRISE
                        </span>
                        <h4 className="text-lg sm:text-xl font-extrabold text-white">
                          Onboarding Form
                        </h4>
                        <p className="text-[11px] sm:text-xs text-zinc-400">
                          Clean + high contrast
                        </p>
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="theme-corp-name" className="text-xs font-bold text-zinc-300">Company name</label>
                        <input
                          id="theme-corp-name"
                          name="companyName"
                          autoComplete="organization"
                          type="text"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          className="w-full h-10 px-3 text-base sm:text-xs rounded-md border-2 border-zinc-800 bg-zinc-900 text-white font-medium focus:outline-none focus:border-zinc-400"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-bold text-zinc-300">Compliance</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {["SOC2 Type II", "ISO 27001", "HIPAA Ready"].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setSelectedOption(opt)}
                              className={`py-2.5 sm:py-2 px-3 sm:px-2 rounded-md text-xs font-bold border-2 transition-all cursor-pointer min-h-[38px] ${
                                selectedOption === opt
                                  ? "bg-zinc-700 text-white border-zinc-500 shadow-md"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsSubmitted(true)}
                        className="w-full h-11 rounded-md font-extrabold text-xs tracking-wider uppercase bg-zinc-700 text-white hover:bg-zinc-600 transition-all cursor-pointer shadow-md min-h-[44px]"
                      >
                        Submit
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ============================================================
                  CONVERSATIONAL MODE
                  ============================================================ */}
              {activeMode === "conversational" && (
                <motion.div
                  key={`conv-${currentTemplateId}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="w-full flex justify-center"
                >
                  {/* 0. Neo-Brutalist Conversational */}
                  {currentTemplateId === "neo-brutalist" && (
                    <div className="w-full max-w-xl flex justify-center">
                      <div className="w-full bg-[#F5F1E8] border-[3px] border-black rounded-none shadow-[8px_8px_0px_0px_#000000] text-black">
                        {/* Top Bar */}
                        <div className="p-3.5 border-b-[2.5px] border-black flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="font-black text-base tracking-tighter">RIVEN</span>
                            <div className="size-2 bg-black" />
                          </div>
                          <span className="text-[10px] font-mono font-black uppercase tracking-widest border-b border-black">
                            FORM 0{convStep} / 03
                          </span>
                        </div>

                        {/* Split Area */}
                        {!isSubmitted ? (
                          <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[280px]">
                            {/* Left Headline */}
                            <div className="sm:col-span-6 p-4 sm:p-5 border-b sm:border-b-0 sm:border-r-[2.5px] border-black flex flex-col justify-between space-y-3">
                              <div className="space-y-2">
                                <h4 className="text-2xl sm:text-4xl font-black uppercase tracking-tighter leading-[0.88] text-black">
                                  DEMO SPECIFICATION FORM
                                </h4>
                                <div className="w-12 h-1 bg-black" />
                                <p className="text-[11px] font-mono text-zinc-700 leading-tight">
                                  High contrast neo-brutalist response collector.
                                </p>
                              </div>

                              <div className="flex items-end">
                                <div className="size-8 bg-[#FFDC58] border-2 border-black flex items-center justify-center">
                                  <ArrowRight className="size-4 stroke-[3] text-black" />
                                </div>
                                <div className="w-4 h-4 bg-[#FFDC58] border-t-2 border-r-2 border-b-2 border-black" />
                              </div>
                            </div>

                            {/* Right Inputs */}
                            <div className="sm:col-span-6 p-4 sm:p-5 flex flex-col justify-between space-y-4">
                              {convStep === 1 && (
                                <div className="space-y-2">
                                  <label htmlFor="theme-conv-neo-name" className="text-[10px] font-mono font-black uppercase tracking-widest text-black">
                                    ■ IDENTIFIER
                                  </label>
                                  <NeoInputFrame icon={<User className="size-4 stroke-[2.5]" />}>
                                    <input
                                      id="theme-conv-neo-name"
                                      name="userName"
                                      autoComplete="name"
                                      type="text"
                                      value={userName}
                                      onChange={(e) => setUserName(e.target.value)}
                                      placeholder="e.g. Aman Kr"
                                      className="w-full h-10 px-3 text-xs font-mono font-semibold bg-transparent text-black focus:outline-none"
                                    />
                                  </NeoInputFrame>
                                </div>
                              )}

                              {convStep === 2 && (
                                <div className="space-y-1.5">
                                  <div className="text-[10px] font-mono font-black uppercase tracking-widest text-black">
                                    ■ PIPELINE
                                  </div>
                                  <div className="space-y-1.5">
                                    {["Feedback form", "Signup flow", "Survey"].map((item, idx) => (
                                      <NeoChoiceCard
                                        key={item}
                                        badge={String.fromCharCode(65 + idx)}
                                        isSelected={selectedOption === item}
                                        onClick={() => {
                                          setSelectedOption(item);
                                          setConvStep(3);
                                        }}
                                        className="p-2.5"
                                      >
                                        <span className="text-xs font-bold text-black">{item}</span>
                                      </NeoChoiceCard>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {convStep === 3 && (
                                <div className="space-y-2">
                                  <div className="text-[10px] font-mono font-black uppercase tracking-widest text-black">
                                    ■ MANIFEST
                                  </div>
                                  <div className="p-3 border-2 border-black bg-white space-y-1 font-mono text-xs">
                                    <p className="font-bold">
                                      NAME: <span className="font-normal">{userName}</span>
                                    </p>
                                    <p className="font-bold">
                                      TYPE: <span className="font-normal">{selectedOption}</span>
                                    </p>
                                  </div>
                                </div>
                              )}

                              <div className="pt-2">
                                <NeoButton
                                  type="button"
                                  onClick={() => {
                                    if (convStep === 3) setIsSubmitted(true);
                                    else setConvStep((p) => Math.min(3, p + 1));
                                  }}
                                  className="w-full h-10 text-xs font-black"
                                >
                                  {convStep === 3 ? "SUBMIT SPECIFICATION ↵" : "CONTINUE →"}
                                </NeoButton>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-8 text-center space-y-3 bg-white">
                            <div className="size-10 bg-[#FFDC58] border-2 border-black flex items-center justify-center mx-auto shadow-[3px_3px_0px_0px_#000]">
                              <Check className="size-5 stroke-[3]" />
                            </div>
                            <h4 className="text-base font-black uppercase">
                              SPECIFICATION RECEIVED
                            </h4>
                            <p className="text-xs font-mono text-zinc-600">
                              {"// Transmission confirmed."}
                            </p>
                            <button
                              type="button"
                              onClick={handleReset}
                              className="text-xs font-mono font-black uppercase underline"
                            >
                              RESTART
                            </button>
                          </div>
                        )}

                        {/* Bottom Bar */}
                        <div className="p-3 border-t-[2.5px] border-black flex items-center justify-between text-xs font-mono font-black">
                          <button
                            type="button"
                            disabled={convStep === 1 || isSubmitted}
                            onClick={() => setConvStep((p) => Math.max(1, p - 1))}
                            className="hover:underline disabled:opacity-30 cursor-pointer"
                          >
                            BACK
                          </button>
                          <span>STEP 0{convStep} / 03</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 1. Typeform Modern */}
                  {currentTemplateId === "typeform-modern" && (
                    <div className="w-full rounded-2xl border border-zinc-200 bg-white p-4 sm:p-8 text-zinc-900 space-y-4 sm:space-y-5 shadow-xl min-h-[360px] sm:min-h-[400px] flex flex-col justify-between">
                      {/* Progress bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                          <span className="text-zinc-900 font-semibold flex items-center gap-1.5">
                            <span className="size-1.5 rounded-full bg-[#D83A1E]" />
                            Step {convStep} of 3
                          </span>
                          <span>
                            {convStep === 1 ? "33%" : convStep === 2 ? "66%" : "100%"} Complete
                          </span>
                        </div>
                        <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                          <motion.div
                            className="h-full bg-zinc-900 rounded-full"
                            initial={{ width: "33%" }}
                            animate={{ width: `${(convStep / 3) * 100}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      </div>

                      {/* Step content */}
                      {!isSubmitted ? (
                        <div className="my-auto py-2 space-y-3.5 sm:space-y-4">
                          {convStep === 1 && (
                            <div className="space-y-2.5 sm:space-y-3">
                              <span className="text-xs font-mono font-bold text-[#D83A1E]">
                                01 →
                              </span>
                              <label htmlFor="theme-dark-name" className="block text-lg sm:text-2xl font-bold text-zinc-900 tracking-tight">
                                What&apos;s your name?
                              </label>
                              <input
                                id="theme-dark-name"
                                name="userName"
                                autoComplete="name"
                                type="text"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                placeholder="Your name..."
                                className="w-full h-10.5 sm:h-10 px-3.5 text-base sm:text-sm rounded-xl bg-zinc-50 border-b-2 border-zinc-900 text-zinc-900 focus:outline-none placeholder:text-zinc-400"
                              />
                              <div className="flex items-center gap-2 pt-0.5 sm:pt-1">
                                <button
                                  type="button"
                                  onClick={() => setConvStep(2)}
                                  className="h-9 sm:h-8.5 px-4 rounded-xl bg-zinc-900 text-white font-bold text-xs flex items-center gap-1.5 hover:bg-zinc-800 cursor-pointer shadow-md min-h-[38px]"
                                >
                                  <span>OK</span>
                                  <Check className="size-3.5" />
                                </button>
                                <span className="text-[10px] sm:text-[11px] text-zinc-400 font-mono">
                                  Press Enter ↵
                                </span>
                              </div>
                            </div>
                          )}

                          {convStep === 2 && (
                            <div className="space-y-2.5 sm:space-y-3">
                              <span className="text-xs font-mono font-bold text-[#D83A1E]">
                                02 →
                              </span>
                              <h4 className="text-lg sm:text-2xl font-bold text-zinc-900 tracking-tight">
                                What are you working on?
                              </h4>
                              <div className="space-y-2">
                                {[
                                  { key: "A", title: "Brand strategy" },
                                  { key: "B", title: "Web app UI" },
                                  { key: "C", title: "Design system" },
                                ].map((item) => (
                                  <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => {
                                      setSelectedOption(item.title);
                                      setConvStep(3);
                                    }}
                                    className="w-full p-2.5 sm:p-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100 text-left flex items-center justify-between transition-all cursor-pointer group min-h-[44px]"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <span className="size-5 rounded-md bg-zinc-200 text-[10px] font-mono font-bold flex items-center justify-center text-zinc-700 group-hover:bg-zinc-900 group-hover:text-white">
                                        {item.key}
                                      </span>
                                      <span className="text-xs font-medium text-zinc-900">
                                        {item.title}
                                      </span>
                                    </div>
                                    <ChevronRight className="size-3.5 text-zinc-400 group-hover:text-zinc-900" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {convStep === 3 && (
                            <div className="space-y-2.5 sm:space-y-3">
                              <span className="text-xs font-mono font-bold text-[#D83A1E]">
                                03 →
                              </span>
                              <h4 className="text-lg sm:text-2xl font-bold text-zinc-900 tracking-tight">
                                All good?
                              </h4>
                              <p className="text-xs text-zinc-500 leading-relaxed">
                                Name: <strong className="text-zinc-900">{userName}</strong> • Option:{" "}
                                <strong className="text-zinc-900">{selectedOption}</strong>
                              </p>
                              <button
                                type="button"
                                onClick={() => setIsSubmitted(true)}
                                className="w-full h-11 sm:h-10 rounded-xl bg-zinc-900 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all cursor-pointer shadow-lg min-h-[44px]"
                              >
                                <span>Submit ✓</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="my-auto py-6 text-center space-y-3">
                          <div className="size-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                            <Check className="size-5" />
                          </div>
                          <h4 className="text-base font-bold text-white">Done</h4>
                          <p className="text-xs text-neutral-400">That&apos;s it.</p>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-[#1A1E21] text-xs text-neutral-400 hover:text-white"
                          >
                            <RotateCcw className="size-3" />
                            <span>Restart</span>
                          </button>
                        </div>
                      )}

                      {/* Nav buttons */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/6 text-xs text-[#626660]">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={convStep === 1 || isSubmitted}
                            onClick={() => setConvStep((p) => Math.max(1, p - 1))}
                            className="p-1.5 rounded-lg border border-white/10 bg-[#1A1E21] text-neutral-300 disabled:opacity-30 cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                          >
                            <ArrowLeft className="size-3" />
                          </button>
                          <button
                            type="button"
                            disabled={convStep === 3 || isSubmitted}
                            onClick={() => setConvStep((p) => Math.min(3, p + 1))}
                            className="p-1.5 rounded-lg border border-white/10 bg-[#1A1E21] text-neutral-300 disabled:opacity-30 cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
                          >
                            <ArrowRight className="size-3" />
                          </button>
                        </div>
                        <span className="font-mono text-[10px] sm:text-[11px] text-[#9A9D96]">
                          Works better on mobile
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 2. Sketchbook */}
                  {currentTemplateId === "sketch" && (
                    <div className="w-full max-w-xl flex justify-center">
                      <SketchCard
                        surfaceBg="#FDFBF7"
                        borderColor="#24201D"
                        className="p-5 sm:p-7 space-y-4 min-h-[360px] sm:min-h-[390px] flex flex-col justify-between"
                      >
                        {/* Conversational Top Bar */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold tracking-wider text-[#1C1917]">
                              RIVEN
                            </span>
                            <span className="text-xs font-mono font-medium text-[#57534E]">
                              {convStep}/3
                            </span>
                          </div>
                          <SketchPencilProgress current={convStep} total={3} />
                        </div>

                        {!isSubmitted ? (
                          <div className="my-auto space-y-4">
                            {convStep === 1 && (
                              <div className="space-y-4">
                                <label
                                  htmlFor="theme-conv-sketch-name"
                                  className="block text-xl sm:text-2xl font-bold text-[#1C1917]"
                                  style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                                >
                                  What&apos;s your name?
                                </label>
                                <SketchInputFrame>
                                  <input
                                    id="theme-conv-sketch-name"
                                    name="userName"
                                    autoComplete="name"
                                    type="text"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                    placeholder="Your name..."
                                    className="w-full h-11 px-3.5 text-sm sm:text-base bg-transparent text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none"
                                  />
                                </SketchInputFrame>
                                <div className="pt-2 flex justify-end">
                                  <SketchButton
                                    type="button"
                                    onClick={() => setConvStep(2)}
                                  >
                                    Next →
                                  </SketchButton>
                                </div>
                              </div>
                            )}

                            {convStep === 2 && (
                              <div className="space-y-4">
                                <h4
                                  className="text-xl sm:text-2xl font-bold text-[#1C1917]"
                                  style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                                >
                                  What&apos;s this about?
                                </h4>
                                <div className="space-y-2">
                                  {["Feedback form", "Signup flow", "Survey"].map((opt) => (
                                    <SketchCardFrame
                                      key={opt}
                                      isSelected={selectedOption === opt}
                                      onClick={() => {
                                        setSelectedOption(opt);
                                        setConvStep(3);
                                      }}
                                      className="cursor-pointer text-left py-2.5 px-3.5"
                                    >
                                      <span className="text-xs sm:text-sm font-medium block">{opt}</span>
                                    </SketchCardFrame>
                                  ))}
                                </div>
                                <div className="pt-2 flex items-center justify-between">
                                  <SketchBackButton onClick={() => setConvStep(1)} />
                                  <SketchButton type="button" onClick={() => setConvStep(3)}>
                                    Next →
                                  </SketchButton>
                                </div>
                              </div>
                            )}

                            {convStep === 3 && (
                              <div className="space-y-4">
                                <h4
                                  className="text-xl sm:text-2xl font-bold text-[#1C1917]"
                                  style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                                >
                                  Review your details
                                </h4>
                                <div className="rounded-xl border border-[#24201D]/25 bg-white p-3.5 space-y-2.5 text-xs sm:text-sm">
                                  <div className="flex items-center justify-between pb-2 border-b border-[#24201D]/10">
                                    <div>
                                      <span className="text-[#57534E] block text-[11px]">Name:</span>
                                      <span className="font-semibold text-[#1C1917]">{userName || "—"}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setConvStep(1)}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <span className="text-[#57534E] block text-[11px]">Topic:</span>
                                      <span className="font-semibold text-[#1C1917]">{selectedOption}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setConvStep(2)}
                                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                  </div>
                                </div>
                                <div className="pt-2 flex items-center justify-between">
                                  <SketchBackButton onClick={() => setConvStep(2)} />
                                  <SketchButton
                                    type="button"
                                    onClick={() => setIsSubmitted(true)}
                                  >
                                    Submit →
                                  </SketchButton>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="my-auto text-center space-y-3 py-6">
                            <SketchMountainFlagDoodle className="w-24 h-20" />
                            <h4
                              className="text-xl sm:text-2xl font-bold text-[#1C1917]"
                              style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                            >
                              All done!
                            </h4>
                            <p className="text-xs sm:text-sm text-[#57534E]">
                              Thank you! Your submission has been captured.
                            </p>
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={handleReset}
                                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                              >
                                Restart flow ↺
                              </button>
                            </div>
                          </div>
                        )}
                      </SketchCard>
                    </div>
                  )}

                  {/* 3. Aerial Atmospheric (Editorial × Japanese Ma × Y2K) */}
                  {currentTemplateId === "minimal-float" && (
                    <div className="w-full rounded-3xl border border-slate-200/80 bg-white/80 backdrop-blur-2xl p-5 sm:p-9 text-slate-900 space-y-6 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.08),0_0_30px_rgba(255,255,255,0.8)] min-h-[380px] sm:min-h-[420px] flex flex-col justify-between relative overflow-hidden font-sans">
                      {/* Top Specular Glint Line */}
                      <div
                        className="absolute top-0 left-0 right-0 h-[1.5px] pointer-events-none"
                        style={{
                          background:
                            "linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.05) 35%, rgba(0, 0, 0, 0.15) 50%, rgba(0, 0, 0, 0.05) 65%, transparent 100%)",
                        }}
                      />

                      {/* Header */}
                      <div className="flex items-center justify-between text-xs font-mono tracking-widest text-slate-500 uppercase border-b border-slate-200/60 pb-3">
                        <span className="text-slate-900 font-bold">Sector 0{convStep} / 03</span>
                        <span className="text-slate-600 font-mono text-xs font-semibold">
                          {Math.round((convStep / 3) * 100)}%
                        </span>
                      </div>

                      {!isSubmitted ? (
                        <div className="my-auto space-y-5">
                          {convStep === 1 && (
                            <div className="space-y-4">
                              <label htmlFor="theme-conv-min-name" className="block text-2xl sm:text-3xl font-serif italic font-normal tracking-tight text-slate-900">
                                What is your name?
                              </label>
                              <input
                                id="theme-conv-min-name"
                                name="userName"
                                autoComplete="name"
                                type="text"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                placeholder="Enter your full name..."
                                className="w-full h-12 px-0 text-lg font-serif bg-transparent border-b-2 border-slate-300 text-slate-900 focus:outline-none focus:border-slate-800 transition-all placeholder:font-sans placeholder:text-sm placeholder:text-slate-400"
                              />
                              <div className="pt-2 flex items-center justify-between">
                                <span className="text-[10px] font-mono text-slate-400">
                                  PRESS ENTER ↵
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setConvStep(2)}
                                  className="px-6 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer shadow-md"
                                >
                                  Continue →
                                </button>
                              </div>
                            </div>
                          )}

                          {convStep === 2 && (
                            <div className="space-y-4">
                              <h4 className="text-2xl sm:text-3xl font-serif italic font-normal tracking-tight text-slate-900">
                                Select your focus area:
                              </h4>
                              <div className="space-y-2">
                                {[
                                  "Brand Identity & Art Direction",
                                  "Product Design & Architecture",
                                  "Design Engineering & Systems",
                                ].map((opt, i) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      setSelectedOption(opt);
                                      setConvStep(3);
                                    }}
                                    className="w-full p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-slate-400 text-left flex items-center justify-between text-xs font-medium text-slate-900 transition-all cursor-pointer min-h-[46px] group"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="font-mono text-xs text-slate-500 font-bold">
                                        0{i + 1}.
                                      </span>
                                      <span className="font-semibold">{opt}</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400 group-hover:text-slate-700 transition-colors">
                                      Select →
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {convStep === 3 && (
                            <div className="space-y-4">
                              <h4 className="text-2xl sm:text-3xl font-serif italic font-normal tracking-tight text-slate-900">
                                Complete submission?
                              </h4>
                              <p className="text-xs font-normal text-slate-500">
                                Ready to submit responses.
                              </p>
                              <button
                                type="button"
                                onClick={() => setIsSubmitted(true)}
                                className="w-full h-12 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-mono font-bold text-xs uppercase tracking-widest shadow-md cursor-pointer min-h-[46px] transition-all"
                              >
                                Submit Answers
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="my-auto text-center space-y-3">
                          <div className="size-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                            <Check className="size-6 stroke-[2.5]" />
                          </div>
                          <h4 className="text-2xl font-serif italic text-slate-900">Thank You</h4>
                          <p className="text-xs text-slate-500 font-normal">
                            Your response has been successfully recorded.
                          </p>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="text-xs font-mono text-slate-500 underline uppercase tracking-wider pt-2 cursor-pointer"
                          >
                            Start Over
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 4. Developer Terminal (Git Bash) */}
                  {currentTemplateId === "dark-command" && (
                    <div className="w-full rounded-2xl border border-zinc-800 bg-[#000000] p-4 sm:p-8 font-mono text-zinc-200 space-y-4 sm:space-y-5 shadow-2xl min-h-[360px] sm:min-h-[400px] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs pb-2 border-b border-zinc-800">
                        <span className="text-[#22c55e] font-bold flex items-center gap-1.5 text-[11px] sm:text-xs">
                          <Terminal className="size-3.5" />[ STEP {convStep}/3 ]
                        </span>
                        <span className="text-zinc-500 font-mono text-[10px] sm:text-xs">main</span>
                      </div>

                      {!isSubmitted ? (
                        <div className="my-auto space-y-3.5 sm:space-y-4">
                          {convStep === 1 && (
                            <div className="space-y-2.5 sm:space-y-3">
                              <div className="flex items-center gap-1.5 text-xs">
                                <span className="text-[#22c55e]">user@riven</span>
                                <span className="text-[#eab308]">~/form</span>
                                <span className="text-[#06b6d4]">(main)</span>
                                <span className="text-white font-bold">$</span>
                              </div>
                              <label htmlFor="theme-conv-term-name" className="block text-base sm:text-lg font-bold text-white">
                                [1/3] Enter your identifier / name:
                              </label>
                              <input
                                id="theme-conv-term-name"
                                name="userName"
                                autoComplete="name"
                                type="text"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                className="w-full h-10 sm:h-9 px-3 text-base sm:text-xs bg-transparent border-b border-zinc-700 text-white font-mono focus:outline-none focus:border-[#22c55e]"
                              />
                              <div className="pt-0.5 sm:pt-1">
                                <button
                                  type="button"
                                  onClick={() => setConvStep(2)}
                                  className="h-8.5 sm:h-8 px-4 rounded-lg bg-[#22c55e] text-black font-bold text-xs font-mono flex items-center gap-1.5 hover:bg-[#4ade80] cursor-pointer min-h-[36px]"
                                >
                                  <span>Continue [Enter]</span>
                                </button>
                              </div>
                            </div>
                          )}

                          {convStep === 2 && (
                            <div className="space-y-2.5 sm:space-y-3">
                              <div className="flex items-center gap-1.5 text-xs">
                                <span className="text-[#22c55e]">user@riven</span>
                                <span className="text-[#eab308]">~/form</span>
                                <span className="text-[#06b6d4]">(main)</span>
                                <span className="text-white font-bold">$</span>
                              </div>
                              <h4 className="text-base sm:text-lg font-bold text-white">
                                [2/3] Select project type:
                              </h4>
                              <div className="space-y-2">
                                {[
                                  { key: "1", title: "Brand Strategy Engine" },
                                  { key: "2", title: "Next.js Form Studio" },
                                  { key: "3", title: "Global Webhook Pipeline" },
                                ].map((item) => (
                                  <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => {
                                      setSelectedOption(item.title);
                                      setConvStep(3);
                                    }}
                                    className="w-full p-2.5 sm:p-3 rounded-lg border border-zinc-800 bg-zinc-950 hover:border-[#22c55e] text-left flex items-center justify-between transition-all cursor-pointer font-mono text-xs text-zinc-300 hover:text-white min-h-[44px]"
                                  >
                                    <span>
                                      <span className="text-[#eab308]">[{item.key}]</span>{" "}
                                      {item.title}
                                    </span>
                                    <span className="text-[#22c55e] text-[10px] font-bold">
                                      [SELECT]
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {convStep === 3 && (
                            <div className="space-y-2.5 sm:space-y-3">
                              <div className="flex items-center gap-1.5 text-xs">
                                <span className="text-[#22c55e]">user@riven</span>
                                <span className="text-[#eab308]">~/form</span>
                                <span className="text-[#06b6d4]">(main)</span>
                                <span className="text-white font-bold">$</span>
                              </div>
                              <h4 className="text-base sm:text-lg font-bold text-white">
                                [3/3] Ready for submission:
                              </h4>
                              <p className="text-xs text-zinc-400">
                                Target: <span className="text-white font-bold">{userName}</span> •
                                Pipeline:{" "}
                                <span className="text-[#22c55e] font-bold">{selectedOption}</span>
                              </p>
                              <button
                                type="button"
                                onClick={() => setIsSubmitted(true)}
                                className="w-full h-11 sm:h-10 rounded-lg bg-[#22c55e] text-black font-bold text-xs font-mono hover:bg-[#4ade80] cursor-pointer min-h-[44px]"
                              >
                                TRANSMIT PAYLOAD [Enter]
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="my-auto text-center space-y-2">
                          <h4 className="text-sm font-bold text-[#22c55e]">
                            TRANSMISSION SUCCESSFUL
                          </h4>
                          <p className="text-xs text-zinc-400">All responses recorded.</p>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="text-xs text-[#eab308] underline font-mono cursor-pointer"
                          >
                            RESTART
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

// Backwards compatibility alias
export const ThemeShowcase = MasterFormCanvas;
