"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, CheckCircle2, ListFilter, DollarSign, Palette, Code2 } from "lucide-react";

type RoleBranch = "founder" | "designer" | "developer";

export function LogicFlowShowcase() {
  const [activeBranch, setActiveBranch] = useState<RoleBranch>("designer");

  return (
    <section className="relative w-full overflow-hidden py-14 sm:py-24 md:py-36 border-t border-[rgba(241,239,234,0.07)]">
      <div className="relative z-10 mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 xl:px-12">
        {/* Section header */}
        <div className="max-w-4xl space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[1.08] sm:leading-[1.04] tracking-[-0.035em] text-[#F1EFEA]">
            Branching logic with visual clarity.
          </h2>
          <p className="mt-2 sm:mt-4 max-w-2xl text-xs sm:text-sm lg:text-base leading-relaxed text-[#9A9D96]">
            Route respondents down relevant paths based on their answers. Chain conditions visually, simulate paths in real time, and prevent broken loops before publishing.
          </p>
        </div>

        {/* Branch switcher */}
        <div className="mt-6 sm:mt-10 md:mt-14 flex flex-wrap items-center justify-start gap-2 sm:gap-3">
          <span className="text-[11px] sm:text-xs font-mono text-[#9A9D96] mr-1 w-full sm:w-auto">
            Simulate Rule Path:
          </span>
          {(
            [
              { id: "founder", label: "Founder", icon: DollarSign },
              { id: "designer", label: "Designer", icon: Palette },
              { id: "developer", label: "Developer", icon: Code2 },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeBranch === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveBranch(id)}
                className={`relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer min-h-[38px] ${
                  active
                    ? "bg-[#F1EFEA] text-[#0D0F10] font-bold border border-[#F1EFEA] shadow-xs"
                    : "bg-[#1A1E21] border border-[rgba(241,239,234,0.07)] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B]"
                }`}
              >
                <Icon
                  className={`size-3.5 relative z-10 ${active ? "text-[#0D0F10]" : "text-[#9A9D96]"}`}
                />
                <span className="relative z-10">{label} Path</span>
              </button>
            );
          })}
        </div>

        {/* Visual flow canvas */}
        <div className="mt-5 sm:mt-8 md:mt-10 relative rounded-none sm:rounded-3xl border-0 sm:border sm:border-[rgba(241,239,234,0.08)] sm:border-t-[rgba(241,239,234,0.16)] bg-transparent sm:bg-[#0D0F10] p-0 sm:p-8 md:p-14 backdrop-blur-none sm:backdrop-blur-md overflow-hidden sm:shadow-2xl">
          {/* Dot overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-0 sm:opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(241,239,234,0.12) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />

          {/* Status banner */}
          <div className="relative z-10 mb-5 sm:mb-10 flex flex-wrap items-center justify-between gap-2 sm:gap-3 px-3 py-2 sm:px-4 sm:py-3 rounded-xl border border-[rgba(241,239,234,0.12)] sm:border-[rgba(241,239,234,0.08)] bg-[#1A1E21] sm:bg-[#131618] backdrop-blur-md text-[10px] sm:text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[#9A9D96] leading-relaxed">
                <strong className="text-[#F1EFEA]">
                  IF (Role == &quot;{activeBranch.toUpperCase()}&quot;)
                </strong>{" "}
                GO TO{" "}
                <strong className="text-[#F1EFEA]">
                  &quot;
                  {activeBranch === "founder"
                    ? "Funding & MRR"
                    : activeBranch === "designer"
                      ? "Design Stack"
                      : "Tech Architecture"}
                  &quot;
                </strong>
              </span>
            </div>
            <span className="font-mono text-[10px] sm:text-[11px] text-[#626660] hidden sm:inline">
              Evaluation: True • No loops
            </span>
          </div>

          {/* Node graph */}
          <div className="relative z-10 flex flex-col items-center space-y-3 sm:space-y-5 max-w-xl mx-auto w-full">
            {/* Start node */}
            <div className="flex flex-col items-center">
              <div className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-[#F1EFEA] text-[10px] sm:text-xs font-mono font-bold flex items-center gap-1.5 sm:gap-2 shadow-xs">
                <Play className="size-3 sm:size-3.5 fill-current text-[#9A9D96]" />
                <span>FORM START</span>
              </div>
              <div className="h-3.5 sm:h-6 w-px bg-[rgba(241,239,234,0.15)] my-0.5" />
            </div>

            {/* Root node */}
            <div className="w-full max-w-lg p-3.5 sm:p-6 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] shadow-xl space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#9A9D96]">
                <span className="flex items-center gap-1.5 sm:gap-2 text-[#F1EFEA] font-bold text-[11px] sm:text-xs">
                  <ListFilter className="size-3.5 text-[#D83A1E]" />
                  Q1 • Single Select
                </span>
                <span className="px-2 py-0.5 rounded bg-[#22272B] text-[10px] sm:text-[11px] text-[#9A9D96]">
                  3 Branch Rules
                </span>
              </div>
              <h4 className="text-sm sm:text-lg font-bold text-[#F1EFEA]">
                What&apos;s your role?
              </h4>
              <div className="flex gap-1.5 sm:gap-2 pt-0.5 sm:pt-1">
                {(["founder", "designer", "developer"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setActiveBranch(r)}
                    className={`flex-1 py-2 px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold capitalize transition-all cursor-pointer min-h-[38px] ${
                      activeBranch === r
                        ? "bg-[#F1EFEA] text-[#0D0F10] font-bold shadow-xs"
                        : "bg-[#22272B] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#2A3035]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Wire */}
            <div className="flex items-center justify-center w-full max-w-lg my-0.5 sm:my-1">
              <div className="h-5 sm:h-7 w-px bg-linear-to-b from-[rgba(241,239,234,0.15)] to-[rgba(241,239,234,0.25)]" />
            </div>

            {/* Branch node */}
            <AnimatePresence mode="wait">
              {activeBranch === "founder" && (
                <motion.div
                  key="branch-founder"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-md p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.2)] border-t-[rgba(241,239,234,0.3)] bg-[#1A1E21] shadow-2xl space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#F1EFEA]">
                    <span className="flex items-center gap-1.5 font-bold">
                      <DollarSign className="size-3.5 text-[#E5A93C]" />
                      Founder path
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D83A1E] text-[10px] font-bold text-white shadow-xs">
                      Active
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-[#F1EFEA]">
                    What stage are you at?
                  </h4>
                  <div className="p-2 sm:p-2.5 rounded-xl bg-[#22272B] border border-[rgba(241,239,234,0.06)] text-[11px] sm:text-xs text-[#9A9D96]">
                    Stage + funding amount
                  </div>
                </motion.div>
              )}

              {activeBranch === "designer" && (
                <motion.div
                  key="branch-designer"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-md p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.2)] border-t-[rgba(241,239,234,0.3)] bg-[#1A1E21] shadow-2xl space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#F1EFEA]">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Palette className="size-3.5 text-[#D83A1E]" />
                      Designer path
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D83A1E] text-[10px] font-bold text-white shadow-xs">
                      Active
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-[#F1EFEA]">
                    Which tools do you use?
                  </h4>
                  <div className="p-2 sm:p-2.5 rounded-xl bg-[#22272B] border border-[rgba(241,239,234,0.06)] text-[11px] sm:text-xs text-[#9A9D96]">
                    Multi-select • Figma, Tailwind, React
                  </div>
                </motion.div>
              )}

              {activeBranch === "developer" && (
                <motion.div
                  key="branch-dev"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-md p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.2)] border-t-[rgba(241,239,234,0.3)] bg-[#1A1E21] shadow-2xl space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#F1EFEA]">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Code2 className="size-3.5 text-[#38BDF8]" />
                      Developer path
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D83A1E] text-[10px] font-bold text-white shadow-xs">
                      Active
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-[#F1EFEA]">
                    What&apos;s your stack?
                  </h4>
                  <div className="p-2 sm:p-2.5 rounded-xl bg-[#22272B] border border-[rgba(241,239,234,0.06)] text-[11px] sm:text-xs text-[#9A9D96]">
                    Single-select • Next.js, Remix, Vite
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Wire */}
            <div className="flex items-center justify-center w-full max-w-md my-0.5 sm:my-1">
              <div className="h-5 sm:h-6 w-px bg-linear-to-b from-[rgba(241,239,234,0.15)] to-[rgba(241,239,234,0.25)]" />
            </div>

            {/* Terminal node */}
            <div className="flex flex-col items-center">
              <div className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-[#F1EFEA] text-[10px] sm:text-xs font-mono font-bold flex items-center gap-1.5 sm:gap-2 shadow-xs">
                <CheckCircle2 className="size-3.5 text-[#D83A1E]" />
                <span>RECONNECT &amp; SUBMIT</span>
              </div>
            </div>
          </div>

          {/* Bottom feature cards */}
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[rgba(241,239,234,0.08)] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left text-xs text-[#9A9D96]">
            <div className="space-y-1">
              <span className="font-semibold text-[#F1EFEA] block text-xs">10 Operators</span>
              <span className="text-[10px] sm:text-[11px] text-[#626660]">
                Equals, contains, greater than, between, matches regex &amp; more.
              </span>
            </div>
            <div className="space-y-1">
              <span className="font-semibold text-[#F1EFEA] block text-xs">AND / OR Logic</span>
              <span className="text-[10px] sm:text-[11px] text-[#686862]">
                Chain multiple conditions together.
              </span>
            </div>
            <div className="space-y-1">
              <span className="font-semibold text-[#F1EFEA] block text-xs">Loop protection.</span>
              <span className="text-[10px] sm:text-[11px] text-[#686862]">
                Stops you from creating infinite loops.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
