"use client";

import React from "react";
import { type FormTemplate } from "~/lib/templates";
import { Terminal, Check, ArrowRight, CornerDownLeft } from "lucide-react";

interface AuthenticThemeCardPreviewProps {
  template: FormTemplate;
  className?: string;
}

export function AuthenticThemeCardPreview({ template, className = "" }: AuthenticThemeCardPreviewProps) {
  const templateId = template.theme.templateId || "modern-minimal";
  const firstField = template.fields[0];
  const secondField = template.fields[1];

  // 1. SKETCHBOOK HAND-DRAWN
  if (templateId === "sketch") {
    return (
      <div
        className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-[#F9F6F0] text-[#1C1917] ${className}`}
      >
        {/* Paper Grain Texture */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#D6CEBE_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

        {/* New Sketch Sheet with Corner Marks */}
        <div
          className="relative z-10 w-full h-full p-3.5 bg-[#FDFBF7] border-[1.5px] border-[#24201D] rounded-xl flex flex-col justify-between shadow-[2px_2px_0px_rgba(36,32,29,0.06)]"
        >
          {/* Subtle Corner Hatch Accents */}
          <div className="absolute top-1 left-1 w-2.5 h-2.5 border-t border-l border-[#24201D]/40 pointer-events-none" />
          <div className="absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r border-[#24201D]/40 pointer-events-none" />

          <div className="flex items-center justify-between border-b border-dashed border-[#24201D]/20 pb-1.5">
            <span className="text-xs font-bold text-[#1C1917] flex items-center gap-1" style={{ fontFamily: "var(--font-patrick-hand), cursive" }}>
              <span>{template.category}</span>
            </span>
            <span className="text-[10px] font-mono text-[#78716C]">
              1/—
            </span>
          </div>

          {/* Clean Paper Mock Field */}
          <div className="space-y-1 my-auto">
            <div className="text-[11px] font-medium text-[#1C1917] leading-tight">
              {firstField?.label || "Your Feedback"} *
            </div>
            <div className="w-full h-6 px-2.5 border-[1.5px] border-[#24201D]/60 rounded-md flex items-center text-[10px] text-[#8C857B] bg-white">
              {firstField?.placeholder || "Write here..."}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-[#57534E]">
              {template.estimatedTime}
            </span>
            <div className="text-[10px] font-medium px-2.5 py-0.5 bg-[#1C1917] text-white rounded-md flex items-center gap-1">
              <span>Submit</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. NEO-BRUTALIST
  if (templateId === "neo-brutalist") {
    return (
      <div className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-[#F5F1E8] text-[#000000] font-sans ${className}`}>
        {/* Hard Dot Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000000_1px,transparent_1px)] [background-size:14px_14px] opacity-15" />

        {/* Tactile Brutalist Box */}
        <div className="relative z-10 w-full h-full p-3 bg-white border-[2.5px] border-black shadow-[4px_4px_0px_0px_#000000] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 bg-[#FFDC58] border-[1.5px] border-black text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_#000000]">
              {template.category}
            </span>
            <span className="text-[10px] font-mono font-bold bg-black text-white px-1.5 py-0.5">
              BRUTAL
            </span>
          </div>

          {/* Brutalist Input Preview */}
          <div className="space-y-1 my-auto">
            <div className="text-[11px] font-black uppercase tracking-tight text-black flex items-center gap-1">
              <span>{firstField?.label || "Full Name"}</span>
              <span className="text-red-500">*</span>
            </div>
            <div className="w-full h-7 px-2 border-[2px] border-black bg-[#F5F1E8] text-[10px] font-mono flex items-center text-zinc-700 shadow-[2px_2px_0px_#000000]">
              {firstField?.placeholder || "Type here..."}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t-[1.5px] border-black/15">
            <span className="text-[10px] font-mono font-bold text-zinc-600">
              {template.fields.length} Qs • {template.estimatedTime}
            </span>
            <div className="px-2.5 py-0.5 bg-[#FFDC58] border-[1.5px] border-black text-[10px] font-black flex items-center gap-1 shadow-[2px_2px_0px_#000000]">
              <span>NEXT</span>
              <ArrowRight className="size-2.5 stroke-[3]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. DARK COMMAND / TERMINAL CLI
  if (templateId === "dark-command") {
    return (
      <div className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-[#000000] text-[#F1EFEA] font-mono ${className}`}>
        {/* Terminal Window Frame */}
        <div className="relative z-10 w-full h-full p-3 rounded-xl bg-[#0D0F10] border border-[#1E293B] shadow-2xl flex flex-col justify-between">
          {/* Title Bar */}
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-2">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-rose-500/90" />
              <span className="size-2 rounded-full bg-amber-500/90" />
              <span className="size-2 rounded-full bg-emerald-500/90" />
            </div>
            <span className="text-[10px] text-zinc-400 font-mono tracking-wider">
              bash - riven@dev:~
            </span>
            <span className="text-[9px] px-1 rounded bg-[#1E293B] text-[#05CE91] font-mono">
              v2.4
            </span>
          </div>

          {/* Terminal Command Flow */}
          <div className="space-y-1.5 my-auto pl-1">
            <div className="text-[10px] text-zinc-400 flex items-center gap-1">
              <span className="text-[#05CE91] font-bold">riven:~$</span>
              <span className="text-zinc-300 truncate">{template.name.toLowerCase().replace(/\s+/g, "-")}</span>
            </div>
            <div className="text-[11px] text-white flex items-center gap-1.5">
              <span className="text-[#05CE91] font-bold">&gt;</span>
              <span className="font-semibold text-zinc-200 truncate">{firstField?.label || "enter_input"}</span>
              <span className="inline-block w-1.5 h-3.5 bg-[#05CE91] animate-pulse" />
            </div>
            {secondField && (
              <div className="text-[9px] text-zinc-500 pl-3 truncate">
                {"// next: "}{secondField.label.toLowerCase()}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t border-[#1E293B]">
            <span className="text-[9px] text-[#05CE91] font-mono flex items-center gap-1">
              <Terminal className="size-2.5" />
              <span>ready</span>
            </span>
            <span className="text-[9px] text-zinc-400 font-mono">
              [press return ↵]
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 4. MINIMAL FLOAT / AERIAL ATMOSPHERIC
  if (templateId === "minimal-float") {
    return (
      <div className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-slate-50 text-slate-900 font-sans ${className}`}>
        {/* Ambient Ethereal Glow */}
        <div className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-white blur-2xl opacity-90" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 size-36 rounded-full bg-slate-200 blur-2xl opacity-60" />

        {/* Floating Frosted Glass Card */}
        <div className="relative z-10 w-full h-full p-3 rounded-2xl bg-white/80 border border-slate-200/80 backdrop-blur-xl shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-800">
              <span className="size-1 rounded-full bg-slate-800" />
              <span>{template.category}</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              {template.estimatedTime}
            </span>
          </div>

          <div className="space-y-1.5 my-auto">
            <div className="text-xs font-semibold text-slate-900 tracking-tight truncate">
              {firstField?.label || "VIP Appointment"}
            </div>
            <div className="w-full h-6 px-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 flex items-center text-[10px] text-slate-500">
              {firstField?.placeholder || "Select preferred date..."}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
            <span className="text-[10px] text-slate-500">
              Aerial Design
            </span>
            <div className="px-2.5 py-0.5 rounded-full bg-slate-900 text-[10px] font-medium text-white shadow-xs">
              Continue
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. ENTERPRISE CORPORATE
  if (templateId === "corporate") {
    return (
      <div className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-[#FAFAFA] text-[#18181B] font-sans ${className}`}>
        {/* Subtle Corporate Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#E4E4E7_1px,transparent_1px),linear-gradient(to_bottom,#E4E4E7_1px,transparent_1px)] bg-[size:16px_16px] opacity-60" />

        {/* Structured Boxed Card */}
        <div className="relative z-10 w-full h-full p-3 bg-white border border-[#D4D4D8] border-t-2 border-t-zinc-900 rounded-lg shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-700 bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200">
              {template.category}
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">
              SEC 01 / 0{template.fields.length}
            </span>
          </div>

          <div className="space-y-1 my-auto">
            <label className="text-[11px] font-semibold text-zinc-900 block truncate">
              {firstField?.label || "Candidate Name"}
              <span className="text-zinc-600 ml-0.5">*</span>
            </label>
            <div className="w-full h-6 px-2 rounded border border-zinc-200 bg-zinc-50/50 flex items-center text-[10px] text-zinc-500">
              {firstField?.placeholder || "Required input field"}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-zinc-100">
            <span className="text-[10px] text-zinc-500">
              Enterprise Ready
            </span>
            <div className="px-2 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-semibold">
              Save &amp; Proceed
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 6. TYPEFORM MODERN / CONVERSATIONAL
  if (templateId === "typeform-modern") {
    return (
      <div className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-[#FAFAFA] text-[#18181B] font-sans ${className}`}>
        {/* Modern Dot Pattern */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#E4E4E7_1px,transparent_1px)] [background-size:14px_14px]" />

        <div className="relative z-10 w-full h-full p-3 rounded-2xl bg-white border border-zinc-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-[#D83A1E] font-bold">1 →</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                {template.category}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-12 h-1 bg-zinc-100 rounded-full overflow-hidden">
                <div className="w-1/3 h-full bg-[#18181B]" />
              </div>
            </div>
          </div>

          <div className="space-y-1 my-auto">
            <div className="text-xs font-bold text-zinc-900 tracking-tight leading-snug line-clamp-2">
              {firstField?.label || "What is your main question?"}
            </div>
            <div className="w-full h-6 px-2 border-b border-zinc-300 flex items-center text-[10px] text-zinc-400 italic">
              {firstField?.placeholder || "Type your answer here..."}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[9px] font-mono text-zinc-500">
              {template.estimatedTime}
            </span>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#18181B] text-white text-[10px] font-bold shadow-xs">
              <span>OK</span>
              <Check className="size-2.5 stroke-[3]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 7. MODERN MINIMAL (DEFAULT)
  return (
    <div className={`relative h-44 w-full p-3.5 flex flex-col justify-between overflow-hidden select-none bg-[#FAFAFA] text-[#18181B] font-sans ${className}`}>
      {/* Subtle Dot Pattern */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#E4E4E7_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="relative z-10 w-full h-full p-3 rounded-2xl bg-white border border-zinc-200 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[10px] font-semibold text-zinc-700">
            {template.category}
          </span>
          <span className="text-[10px] font-mono text-zinc-500">
            {template.estimatedTime}
          </span>
        </div>

        <div className="space-y-1.5 my-auto">
          <div className="text-xs font-semibold text-zinc-900 tracking-tight truncate">
            {firstField?.label || "Contact Form"}
          </div>
          <div className="w-full h-6 px-2 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center text-[10px] text-zinc-500">
            {firstField?.placeholder || "user@example.com"}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-zinc-100">
          <span className="text-[10px] text-zinc-500">
            {template.fields.length} Fields
          </span>
          <div className="px-2 py-0.5 rounded-lg bg-[#18181B] text-white text-[10px] font-semibold flex items-center gap-1">
            <span>Submit</span>
            <CornerDownLeft className="size-2.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
