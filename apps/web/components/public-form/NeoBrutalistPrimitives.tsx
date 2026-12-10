"use client";

import React from "react";

/* ── Default Neo-Brutalist Architectural Design Tokens ─────────── */
export const NEO = {
  bg: "#F5F1E8",
  bodyBg: "#F5F1E8",
  surfaceBg: "#FFFFFF",
  primary: "#FFDC58",
  primaryForeground: "#000000",
  border: "#000000",
  text: "#000000",
  mutedText: "#52525B",
  cardShadow: "6px 6px 0px 0px #000000",
  btnShadow: "5px 5px 0px 0px #000000",
  inputShadow: "0px 0px 0px 0px #000000",
  smShadow: "3px 3px 0px 0px #000000",
  font: "var(--font-manrope), sans-serif",
};

/* ── 1. Neo-Brutalist Frame / Card ──────────────────────────────── */
export function NeoCard({
  children,
  className = "",
  style = {},
  surfaceBg = "#F5F1E8",
  borderColor = "#000000",
  hasShadow = false,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  surfaceBg?: string;
  borderColor?: string;
  hasShadow?: boolean;
}) {
  return (
    <div
      className={`relative w-full rounded-none border-[2.5px] transition-all ${className}`}
      style={{
        backgroundColor: surfaceBg,
        borderColor: borderColor,
        boxShadow: hasShadow ? "6px 6px 0px 0px #000000" : undefined,
        ...style,
      }}
    >
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

/* ── 2. Neo-Brutalist Sharp Button ──────────────────────────────── */
export function NeoButton({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
  className = "",
  style = {},
  icon,
}: {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "dark" | "outline";
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
}) {
  let bg = "#FFDC58";
  let text = "#000000";

  if (variant === "secondary") {
    bg = "#FFFFFF";
    text = "#000000";
  } else if (variant === "dark") {
    bg = "#000000";
    text = "#FFFFFF";
  } else if (variant === "outline") {
    bg = "transparent";
    text = "#000000";
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center gap-3 rounded-none border-[2.5px] border-black px-8 py-3.5 font-black text-sm uppercase tracking-widest transition-all cursor-pointer select-none active:translate-x-1 active:translate-y-1 active:shadow-none hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_0px_#000000] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-[2px_2px_0px_0px_#000000] ${className}`}
      style={{
        backgroundColor: bg,
        color: text,
        boxShadow: disabled ? "2px 2px 0px 0px #000000" : "6px 6px 0px 0px #000000",
        ...style,
      }}
    >
      <span>{children}</span>
      {icon && <span className="shrink-0">{icon}</span>}
    </button>
  );
}

/* ── 3. Neo-Brutalist Sharp Badge ───────────────────────────────── */
export function NeoBadge({
  children,
  className = "",
  variant = "yellow",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "yellow" | "black" | "white" | "coral" | "cyan" | "lime";
}) {
  const bgMap: Record<string, string> = {
    yellow: "bg-[#FFDC58] text-black",
    black: "bg-black text-white",
    white: "bg-white text-black",
    coral: "bg-[#FF6B6B] text-white",
    cyan: "bg-[#4DEEEA] text-black",
    lime: "bg-[#B8FF9F] text-black",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-none border-2 border-black font-mono font-black text-xs tracking-widest uppercase select-none ${
        bgMap[variant] || bgMap.yellow
      } ${className}`}
    >
      {children}
    </span>
  );
}

/* ── 4. Neo-Brutalist Vertical / Horizontal Progress ────────────── */
export function NeoProgress({
  value,
  max = 100,
  label,
  showPercentage = true,
  orientation = "horizontal",
}: {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  orientation?: "horizontal" | "vertical";
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  if (orientation === "vertical") {
    const totalSteps = 6;
    const activeStep = Math.ceil((percentage / 100) * totalSteps);

    return (
      <div className="flex flex-col items-center gap-2 select-none">
        <div className="flex flex-col items-center gap-1.5 py-1">
          {Array.from({ length: totalSteps }).map((_, i) => {
            const isFilled = i < activeStep;
            return (
              <div
                key={i}
                className={`size-2.5 rounded-none border border-black transition-colors ${
                  isFilled ? "bg-[#FFDC58]" : "bg-black/15"
                }`}
              />
            );
          })}
        </div>
        <div className="h-16 w-[1.5px] bg-black" />
        <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-black [writing-mode:vertical-lr] rotate-180">
          PROGRESS
        </span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center text-xs font-mono font-black text-black uppercase tracking-widest">
          {label && <span>■ {label}</span>}
          {showPercentage && <span>{Math.round(percentage)}%</span>}
        </div>
      )}
      <div className="relative w-full h-3 bg-white rounded-none border-2 border-black overflow-hidden p-0">
        <div
          className="h-full bg-[#FFDC58] transition-all duration-200 border-r-2 border-black"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/* ── 5. Neo-Brutalist Choice Card Frame ─────────────────────────── */
export function NeoChoiceCard({
  children,
  isSelected = false,
  onClick,
  className = "",
  style = {},
  badge,
}: {
  children: React.ReactNode;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  badge?: string;
}) {
  return (
    <div
      onClick={onClick}
      role="radio"
      aria-checked={isSelected}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`relative w-full cursor-pointer select-none rounded-none border-2 border-black p-4 transition-all duration-150 flex items-center justify-between gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${
        isSelected
          ? "bg-[#FFDC58] translate-x-1 translate-y-1 shadow-[2px_2px_0px_0px_#000000]"
          : "bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#000000] shadow-[2px_2px_0px_0px_#000000]"
      } ${className}`}
      style={style}
    >
      <div className="flex items-center gap-3 min-w-0">
        {badge && (
          <span
            className={`size-6 shrink-0 rounded-none border-2 border-black font-mono font-black text-xs flex items-center justify-center ${
              isSelected ? "bg-black text-white" : "bg-white text-black"
            }`}
          >
            {badge}
          </span>
        )}
        <div className="font-bold text-black text-sm sm:text-base leading-snug truncate">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ── 6. Neo-Brutalist Checkbox Frame ────────────────────────────── */
export function NeoCheckboxFrame({
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
  id,
}: {
  checked?: boolean;
  onChange?: (val: boolean) => void;
  label?: React.ReactNode;
  description?: string | null;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <div
      role="checkbox"
      tabIndex={disabled ? -1 : 0}
      aria-checked={checked}
      aria-labelledby={id ? `${id}-label` : undefined}
      id={id}
      onClick={() => !disabled && onChange?.(!checked)}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !disabled) {
          e.preventDefault();
          onChange?.(!checked);
        }
      }}
      className={`flex items-start gap-3.5 p-4 rounded-none border-2 border-black transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black ${
        checked
          ? "bg-[#FFDC58] translate-x-0.5 translate-y-0.5 shadow-[2px_2px_0px_0px_#000000]"
          : "bg-white hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#000000] shadow-[2px_2px_0px_0px_#000000]"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <div className="pt-0.5">
        <div
          className={`size-5 rounded-none border-2 border-black flex items-center justify-center transition-colors ${
            checked ? "bg-black text-white" : "bg-white"
          }`}
        >
          {checked && <div className="size-2.5 bg-white" />}
        </div>
      </div>
      <div className="space-y-0.5 min-w-0">
        <span id={id ? `${id}-label` : undefined} className="text-sm font-bold text-black leading-snug block">
          {label}
        </span>
        {description && (
          <p className="text-xs font-mono text-zinc-600 leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── 7. Neo-Brutalist Radio Frame ───────────────────────────────── */
export function NeoRadioFrame({
  checked = false,
  onChange,
  label,
  id,
  name,
  disabled = false,
}: {
  checked?: boolean;
  onChange?: () => void;
  label?: React.ReactNode;
  id?: string;
  name?: string;
  disabled?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      onClick={onChange}
      className={`inline-flex items-center gap-3 cursor-pointer select-none font-mono ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      <input
        id={id}
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
      />
      <div className="size-5 rounded-none border-2 border-black bg-white flex items-center justify-center">
        {checked && <div className="size-2.5 bg-black" />}
      </div>
      {label && <span className="text-sm font-bold text-black">{label}</span>}
    </label>
  );
}

/* ── 8. Neo-Brutalist Input Container with Right Icon End-Cap ───── */
export function NeoInputFrame({
  children,
  className = "",
  style = {},
  icon,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
}) {
  return (
    <div
      className={`relative w-full rounded-none border-[2.5px] border-black bg-white flex items-stretch transition-all focus-within:shadow-[4px_4px_0px_0px_#FFDC58] ${className}`}
      style={style}
    >
      <div className="flex-1 min-w-0 flex items-center">{children}</div>
      {icon && (
        <div className="w-12 sm:w-14 shrink-0 bg-black text-white flex items-center justify-center border-l-[2.5px] border-black select-none">
          {icon}
        </div>
      )}
    </div>
  );
}
