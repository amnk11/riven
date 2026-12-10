"use client";

import React, { useMemo } from "react";
import { useFormTheme } from "~/components/public-form/FormThemeContext";

import type { FormField } from "./types";
export type { FormField };

interface CanvasWrapperProps {
  children: React.ReactNode;
  isEmbedMode?: boolean;
  className?: string;
}

/**
 * CanvasWrapper: Injects template-specific ambient canvas atmosphere
 * (Developer grid, editorial paper, frosted glass, or terminal HUD)
 * while ensuring seamless flush embedding in embed mode.
 */
export function CanvasWrapper({ children, isEmbedMode = false, className = "" }: CanvasWrapperProps) {
  const t = useFormTheme();
  const templateId = t.templateId;

  if (isEmbedMode) {
    return (
      <div className={`w-full min-h-0 bg-transparent p-0 overflow-x-hidden ${className}`}>
        {children}
      </div>
    );
  }



  if (templateId === "dark-command") {
    return (
      <div
        className={`min-h-screen w-full bg-[#000000] transition-colors font-mono relative selection:bg-chart-2/25 selection:text-chart-2 ${className}`}
        style={{ backgroundColor: "#000000", fontFamily: t.fontFamily || "'IBM Plex Mono', 'Geist Mono', monospace" }}
      >
        <div className="relative z-10 w-full min-h-screen">{children}</div>
      </div>
    );
  }

  if (templateId === "sketch") {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-center py-4 sm:py-8 md:py-10 px-2 sm:px-6 lg:px-8 transition-colors relative ${className}`}
        style={{ backgroundColor: t.bodyBg || "#F9F6F0", fontFamily: t.fontFamily }}
      >
        {/* Subtle warm paper fiber backdrop */}
        <div
          className="pointer-events-none fixed inset-0 z-0 opacity-40"
          style={{
            backgroundImage: `radial-gradient(#D6CEBE 0.75px, transparent 0.75px)`,
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative z-10 w-full flex-1 flex flex-col items-center justify-center">{children}</div>
      </div>
    );
  }


  if (templateId === "neo-brutalist") {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-center py-4 sm:py-8 px-2 sm:px-4 transition-colors font-sans relative ${className}`}
        style={{ backgroundColor: t.bodyBg || "#F5F1E8", fontFamily: t.fontFamily }}
      >
        <div className="relative z-10 w-full flex flex-col items-center justify-center">{children}</div>
      </div>
    );
  }

  if (templateId === "corporate") {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-start py-8 sm:py-14 px-4 transition-colors font-sans relative ${className}`}
        style={{ backgroundColor: t.bodyBg, fontFamily: t.fontFamily }}
      >

        <div className="relative z-10 w-full flex flex-col items-center">{children}</div>
      </div>
    );
  }

  if (templateId === "minimal-float") {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-start py-6 sm:py-14 px-2 sm:px-8 transition-colors font-sans relative overflow-x-hidden selection:bg-zinc-500/30 ${className}`}
        style={{
          backgroundColor: t.bodyBg || (t.isDark ? "#060709" : "#F8FAFC"),
          color: t.textColor,
          fontFamily: t.fontFamily || "'Plus Jakarta Sans', var(--font-manrope), sans-serif",
        }}
      >
        {/* Atmospheric Skybox: Multi-layer luminous depth radial gradients */}
        <div
          className="pointer-events-none fixed inset-0 z-0 opacity-90"
          style={{
            background: t.isDark
              ? "radial-gradient(ellipse 90% 65% at 50% -10%, rgba(255, 255, 255, 0.08), transparent 70%), radial-gradient(ellipse 70% 45% at 50% 110%, rgba(0, 0, 0, 0.75), transparent 80%), #060709"
              : "radial-gradient(ellipse 100% 70% at 50% -10%, rgba(255, 255, 255, 0.95), transparent 70%), radial-gradient(ellipse 80% 50% at 50% 110%, rgba(241, 245, 249, 0.8), transparent 80%), #F8FAFC",
          }}
        />

        <div className="relative z-10 w-full flex flex-col items-center">{children}</div>
      </div>
    );
  }

  if (templateId === "classic-japanese") {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-start py-8 sm:py-14 px-4 transition-colors font-serif relative ${className}`}
        style={{ backgroundColor: t.bodyBg || "#EFEBE1", fontFamily: t.fontFamily }}
      >
        <div className="relative z-10 w-full flex flex-col items-center">{children}</div>
      </div>
    );
  }

  if (templateId === "typeform-modern") {
    return (
      <div
        className={`min-h-screen w-full flex flex-col items-center justify-center transition-colors font-sans relative selection:bg-zinc-500/30 ${className}`}
        style={{ backgroundColor: t.bodyBg, fontFamily: t.fontFamily }}
      >
        <div className="relative z-10 w-full flex flex-col items-center h-full">{children}</div>
      </div>
    );
  }

  // Default / Modern Minimal: Open Editorial Canvas
  const noBlueSelection = ["modern-minimal", "corporate", "typeform-modern"].includes(templateId) ? "selection:bg-zinc-500/30" : "";
  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center justify-start py-10 sm:py-16 px-4 sm:px-6 transition-colors font-sans relative ${noBlueSelection} ${className}`}
      style={{ backgroundColor: t.bodyBg, fontFamily: t.fontFamily }}
    >
      {/* Subtle top ambient light blur */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-48 bg-linear-to-b from-zinc-200/40 dark:from-zinc-800/20 to-transparent blur-2xl z-0" />
      <div className="relative z-10 w-full flex flex-col items-center">{children}</div>
    </div>
  );
}

/**
 * TrustFooter: Template-adaptive security & brand assurance footer
 */
export function TrustFooter() {
  const t = useFormTheme();
  const templateId = t.templateId;

  if (templateId === "minimal-float") {
    return (
      <div
        className="mt-12 pt-4 border-t border-current/10 w-full flex items-center justify-between text-[11px] font-mono tracking-wider opacity-60 select-none uppercase"
        style={{ color: t.mutedTextColor }}
      >
        <span className="flex items-center gap-2">
          <span className={`size-1.5 rounded-full ${t.isDark ? "bg-[#F1EFEA]" : "bg-slate-800"} animate-pulse`} />
          <span>AERIAL // SECURE TRANSMISSION</span>
        </span>
        <span className="tracking-widest font-semibold">POWERED BY RIVEN</span>
      </div>
    );
  }

  if (templateId === "neo-brutalist") {
    return (
      <div
        className="w-full flex items-center justify-between text-xs font-mono font-black text-black uppercase tracking-widest select-none"
        style={{ fontFamily: t.fontFamily }}
      >
        <span className="flex items-center gap-2">
          <span className="size-2.5 bg-[#FFDC58] border border-black rounded-none" />
          <span>ENCRYPTED TRANSMISSION</span>
        </span>
        <span className="text-[10px] font-mono font-black border-b-2 border-black pb-0.5">
          POWERED BY RIVEN
        </span>
      </div>
    );
  }

  if (templateId === "dark-command") {
    return (
      <div className="mt-8 pt-4 border-t border-[#262830] w-full flex items-center justify-between text-xs font-mono text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          <span>Encrypted transmission</span>
        </span>
        <span className="text-slate-400 font-semibold tracking-wide">Powered by Riven</span>
      </div>
    );
  }

  if (templateId === "corporate") {
    return (
      <div className="mt-8 pt-4 border-t-2 border-zinc-300 dark:border-zinc-700 w-full flex items-center justify-between text-xs font-sans font-medium text-zinc-500 dark:text-zinc-400">
        <span className="flex items-center gap-1.5">
          <svg className="size-3.5 text-zinc-600 dark:text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>Secure submission</span>
        </span>
        <span className="font-semibold">Powered by Riven</span>
      </div>
    );
  }

  if (templateId === "sketch") {
    return (
      <div
        className="mt-8 pt-3 border-t border-dashed border-[#24201D]/20 w-full flex items-center justify-between text-xs text-[#78716C]"
      >
        <span>✎ Hand-crafted form</span>
        <span className="font-semibold text-[#1C1917]">Powered by Riven</span>
      </div>
    );
  }



  // Modern Minimal
  return (
    <div
      className="mt-10 pt-5 border-t w-full flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400"
      style={{ borderColor: t.borderColor }}
    >
      <span className="flex items-center gap-1.5">
        <svg className="size-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <span>Secure submission</span>
      </span>
      <span className="opacity-75 font-semibold">Powered by Riven</span>
    </div>
  );
}

/**
 * IntelligentFieldGrid: Smart 2-column pairing for compact short fields
 * (First/Last name, City/Zip, Date/Time, Phone/Email) on screens >= 640px.
 */
export function IntelligentFieldGrid({
  fields,
  renderField,
}: {
  fields: FormField[];
  renderField: (field: FormField, index: number) => React.ReactNode;
}) {
  const isShortField = (type: string) => {
    return (
      type === "SHORT_TEXT" ||
      type === "NUMBER" ||
      type === "DATE" ||
      type === "TIME" ||
      type === "PHONE" ||
      type === "EMAIL" ||
      type === "PASSWORD" ||
      type === "URL"
    );
  };

  // Pre-calculate spans to ensure odd runs of short fields don't leave empty holes in column 2
  const spans = useMemo(() => {
    const result: string[] = [];
    let i = 0;
    while (i < fields.length) {
      if (!isShortField(fields[i]?.type || "")) {
        result.push("col-span-1 sm:col-span-2");
        i++;
      } else {
        // Find contiguous run of short fields
        let j = i;
        while (j < fields.length && isShortField(fields[j]?.type || "")) {
          j++;
        }
        const runLength = j - i;
        for (let k = 0; k < runLength; k++) {
          // If odd number of short fields and this is the last one in the run, span full width
          if (runLength % 2 === 1 && k === runLength - 1) {
            result.push("col-span-1 sm:col-span-2");
          } else {
            result.push("col-span-1");
          }
        }
        i = j;
      }
    }
    return result;
  }, [fields]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
      {fields.map((field, idx) => {
        const spanClass = spans[idx] || "col-span-1 sm:col-span-2";

        return (
          <div key={field.id} className={`${spanClass} w-full transition-all`}>
            {renderField(field, idx)}
          </div>
        );
      })}
    </div>
  );
}
