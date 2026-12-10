"use client";

import React from "react";

/* ── Sketch Tokens (Designer Paper Prototype) ─────────────────────── */
export const SK = {
  bg: "#F9F6F0",
  surfaceBg: "#FDFBF7",
  inputBg: "#FFFFFF",
  border: "#24201D",
  text: "#1C1917",
  mutedText: "#57534E",
  placeholder: "#8C857B",
  blue: "#2563EB",
  blueHover: "#1D4ED8",
  blueBg: "#EFF6FF",
  headingFont: "var(--font-patrick-hand), 'Patrick Hand', cursive, sans-serif",
  uiFont: "var(--font-geist-sans), var(--font-manrope), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

export const SK_DISABLED = {
  bg: "#F5F2EC",
  border: "#D1C9BC",
  text: "#A8A29E",
};

/* ── Corner Sketch Marks (Draft Registration Hatching) ───────────── */
export function SketchCornerMarks() {
  return (
    <>
      {/* Top Left Corner Hatch */}
      <svg
        className="absolute -top-1.5 -left-1.5 w-6 h-6 pointer-events-none text-[#24201D]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="2" y1="9" x2="9" y2="2" opacity="0.75" />
        <line x1="5" y1="13" x2="13" y2="5" opacity="0.4" />
      </svg>
      {/* Top Right Corner Hatch */}
      <svg
        className="absolute -top-1.5 -right-1.5 w-6 h-6 pointer-events-none text-[#24201D]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="15" y1="2" x2="22" y2="9" opacity="0.75" />
        <line x1="11" y1="5" x2="19" y2="13" opacity="0.4" />
      </svg>
      {/* Bottom Left Corner Hatch */}
      <svg
        className="absolute -bottom-1.5 -left-1.5 w-6 h-6 pointer-events-none text-[#24201D]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="2" y1="15" x2="9" y2="22" opacity="0.75" />
        <line x1="5" y1="11" x2="13" y2="19" opacity="0.4" />
      </svg>
      {/* Bottom Right Signature Multi-Hatch */}
      <svg
        className="absolute -bottom-2 -right-2 w-8 h-8 pointer-events-none text-[#24201D]"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="14" y1="30" x2="30" y2="14" opacity="0.8" />
        <line x1="18" y1="30" x2="30" y2="18" opacity="0.6" />
        <line x1="22" y1="30" x2="30" y2="22" opacity="0.4" />
      </svg>
    </>
  );
}

/* ── sketchbook-ui Paper Paths (VB_W = 600, VB_H = 500) ─────────────────────── */
const PAPER_BG = `M 15 10 C 20 6, 40 4, 80 3 L 300 2 C 400 1.5, 500 2, 520 3 L 565 4 C 578 5, 588 8, 593 14 L 595 485 C 594 492, 589 496, 582 497 L 540 498 C 500 498.5, 450 498, 400 497.5 L 200 497 C 150 497.5, 100 498, 50 497 L 20 496 C 12 494, 7 489, 5 482 L 4 18 C 5 12, 10 10, 15 10 Z`;
const PAPER_BD2 = `M 15.5 10.5 C 20.5 6.5, 40.5 4.5, 80.5 3.5 L 300.5 2.5 C 400.5 2, 500.5 2.5, 520.5 3.5 L 565.5 4.5 C 578.5 5.5, 588.5 8.5, 593.5 14.5 L 595.5 485.5 C 594.5 492.5, 589.5 496.5, 582.5 497.5 L 540.5 498.5 C 500.5 499, 450.5 498.5, 400.5 498 L 200.5 497.5 C 150.5 498, 100.5 498.5, 50.5 497.5 L 20.5 496.5 C 12.5 494.5, 7.5 489.5, 5.5 482.5 L 4.5 18.5 C 5.5 12.5, 10.5 10.5, 15.5 10.5 Z`;

/* ── Authentic Hand-Drawn Fineliner Outer Border Frame (sketchbook-ui) ─────── */
export function SketchHandDrawnFrame({
  className = "",
  strokeColor = SK.border,
  hasCornerMarks = true,
  showBorder = true,
  fillColor = "transparent",
}: {
  className?: string;
  strokeColor?: string;
  hasCornerMarks?: boolean;
  showBorder?: boolean;
  fillColor?: string;
}) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-visible select-none ${className}`}
      aria-hidden="true"
      style={{ color: strokeColor }}
    >
      {/* Hand-drawn organic perimeter line with sketchbook-ui wobbly double-strokes */}
      <svg
        className="absolute inset-0 w-full h-full overflow-visible"
        viewBox="0 0 600 500"
        preserveAspectRatio="none"
        fill="none"
      >
        {fillColor !== "transparent" && (
          <path d={PAPER_BG} fill={fillColor} stroke="none" />
        )}

        {/* Top-Right Dog-Ear Folded Corner bookmark */}
        <path d="M 565 4 L 580 4 L 580 20 Z" fill="#e8e4db" opacity="0.6" />

        {showBorder && (
          <>
            {/* Primary fineliner stroke with sketchbook-ui dashed sketchy line */}
            <path
              d={PAPER_BG}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
              strokeDasharray="1,0.5"
              vectorEffect="non-scaling-stroke"
            />
            {/* Secondary retraced stroke (fineliner double-stroke) */}
            <path
              d={PAPER_BD2}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.3"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>

      {hasCornerMarks && (
        <>
          {/* Top Left Corner: Pen overshoot + draft hatch marks */}
          <svg
            className="absolute -top-2.5 -left-2.5 w-8 h-8 pointer-events-none"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          >
            <line x1="2" y1="10" x2="24" y2="10.5" strokeWidth="1.75" />
            <line x1="10" y1="2" x2="9.5" y2="24" strokeWidth="1.75" />
            <line x1="3" y1="16" x2="16" y2="3" strokeWidth="1.4" opacity="0.75" />
            <line x1="7" y1="20" x2="20" y2="7" strokeWidth="1.1" opacity="0.35" />
          </svg>

          {/* Top Right Corner: Pen overshoot + draft ticks */}
          <svg
            className="absolute -top-2.5 -right-2.5 w-8 h-8 pointer-events-none"
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          >
            <line x1="8" y1="10.5" x2="30" y2="10" strokeWidth="1.75" />
            <line x1="22" y1="2" x2="22.5" y2="24" strokeWidth="1.75" />
            <line x1="16" y1="3" x2="29" y2="16" strokeWidth="1.4" opacity="0.75" />
            <line x1="12" y1="7" x2="25" y2="20" strokeWidth="1.1" opacity="0.35" />
          </svg>

          {/* Bottom Left Corner: Pen overshoot + 3 draft hatch lines */}
          <svg
            className="absolute -bottom-2.5 -left-2.5 w-9 h-9 pointer-events-none"
            viewBox="0 0 36 36"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          >
            <line x1="2" y1="26" x2="26" y2="25.5" strokeWidth="1.75" />
            <line x1="10" y1="10" x2="10.5" y2="34" strokeWidth="1.75" />
            <line x1="2" y1="26" x2="16" y2="36" strokeWidth="1.6" opacity="0.8" />
            <line x1="5" y1="20" x2="20" y2="33" strokeWidth="1.3" opacity="0.55" />
            <line x1="9" y1="16" x2="24" y2="29" strokeWidth="1.1" opacity="0.35" />
          </svg>

          {/* Bottom Right Corner: Pen overshoot + 3 draft hatch lines + signature curl */}
          <svg
            className="absolute -bottom-3 -right-3 w-10 h-10 pointer-events-none"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          >
            <line x1="10" y1="28.5" x2="36" y2="28" strokeWidth="1.75" />
            <line x1="28" y1="10" x2="28.5" y2="36" strokeWidth="1.75" />
            <line x1="16" y1="38" x2="38" y2="16" strokeWidth="1.6" opacity="0.85" />
            <line x1="20" y1="38" x2="38" y2="20" strokeWidth="1.3" opacity="0.6" />
            <line x1="24" y1="38" x2="38" y2="24" strokeWidth="1.1" opacity="0.35" />
            <path
              d="M 31 31 C 34 28, 37 32, 35 35 C 33 37, 30 35, 31 32"
              strokeWidth="1.2"
              opacity="0.65"
            />
          </svg>
        </>
      )}
    </div>
  );
}

/* ── Large Viewport-Dominant Sketchbook Paper Page (Conversational & Full Sheet) ─── */
export function SketchPaperPage({
  children,
  className = "",
  style = {},
  surfaceBg = SK.surfaceBg,
  borderColor = SK.border,
  hasCornerMarks = true,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  surfaceBg?: string;
  borderColor?: string;
  hasCornerMarks?: boolean;
}) {
  return (
    <div
      className={`relative w-full rounded-2xl md:rounded-3xl transition-all ${className}`}
      style={{
        color: SK.text,
        fontFamily: SK.uiFont,
        filter: "drop-shadow(3px 5px 16px rgba(36,32,29,0.07)) drop-shadow(2px 3px 0px rgba(36,32,29,0.05))",
        ...style,
      }}
    >
      <SketchHandDrawnFrame
        strokeColor={borderColor}
        hasCornerMarks={hasCornerMarks}
        fillColor={surfaceBg || SK.surfaceBg}
      />
      <div className="relative z-10 w-full h-full flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

/* ── Sketch Paper Card (sketchbook-ui Border & Paper Shape with preserved background) ─── */
export function SketchCard({
  children,
  className = "",
  style = {},
  hasCornerMarks = true,
  surfaceBg = SK.surfaceBg,
  borderColor = SK.border,
  showBorder = true,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  hasCornerMarks?: boolean;
  surfaceBg?: string;
  borderColor?: string;
  showBorder?: boolean;
  // Deprecated props retained for safety
  showNotebookLines?: boolean;
  showMarginLine?: boolean;
  rotation?: string;
  showTape?: boolean;
}) {
  return (
    <div
      className={`relative w-full rounded-2xl transition-all ${className}`}
      style={{
        color: SK.text,
        fontFamily: SK.uiFont,
        filter: "drop-shadow(3px 5px 18px rgba(36,32,29,0.08)) drop-shadow(2px 3px 0px rgba(36,32,29,0.06))",
        ...style,
      }}
    >
      {/* Hand-drawn sketchbook-ui border & organic paper shape with current background */}
      <SketchHandDrawnFrame
        strokeColor={borderColor}
        hasCornerMarks={hasCornerMarks}
        showBorder={showBorder}
        fillColor={surfaceBg || SK.surfaceBg}
      />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

// Alias for backwards compatibility
export const SketchPaperCard = SketchCard;

/* ── sketchbook-ui Button Normalized Paths (240x60 viewBox) ──────────────── */
const BTN_BG_PATH = `M 13 5.3 C 15 4, 20 3.4, 24 3.4 L 93 2.6 C 100 2.6, 107 3, 114 3.4 L 180 4.3 C 188 4.7, 194 5, 202 5.6 C 207 6.4, 213 7.7, 216 10.3 L 224 19 C 226 23.6, 227 28.3, 226 32.3 L 225 43.7 C 224 47, 222 50.3, 216 52.3 L 202 55 C 194 56, 185 56.3, 178 56.3 L 107 57 C 96 57, 85 56.6, 74 56.3 L 30 55.7 C 24 55.3, 17 54.4, 13 52.3 C 8.6 50.3, 6.5 47, 5.5 43.7 L 4.3 32.3 C 4.3 27, 4.3 21.7, 5.5 17 L 7.7 10.3 C 8.6 7.7, 10.8 6.4, 13 5.3 Z`;
const BTN_BD1_PATH = `M 13.5 5.5 C 15.5 4.2, 20.5 3.6, 24.5 3.5 L 93.5 2.8 C 100.5 2.8, 107.5 3.2, 114.5 3.6 L 180.5 4.5 C 188.5 4.9, 194.5 5.2, 202.5 5.8 C 207.5 6.6, 213.5 7.9, 216.5 10.5 L 224.5 19.2 C 226.5 23.8, 227.5 28.5, 226.5 32.5 L 225.5 43.9 C 224.5 47.2, 222.5 50.5, 216.5 52.5 L 202.5 55.2 C 194.5 56.2, 185.5 56.5, 178.5 56.5 L 107.5 57.2 C 96.5 57.2, 85.5 56.8, 74.5 56.5 L 30.5 55.9 C 24.5 55.5, 17.5 54.6, 13.5 52.5 C 9.1 50.5, 7 47.2, 6 43.9 L 4.8 32.5 C 4.8 27.2, 4.8 21.9, 6 17.2 L 8.2 10.5 C 9.1 7.9, 11.3 6.6, 13.5 5.5 Z`;
const BTN_BD2_PATH = `M 14 6 C 16 4.5, 21 4, 25 3.8 L 94 3.1 C 101 3.1, 108 3.5, 115 3.9 L 181 4.8 C 189 5.2, 195 5.5, 203 6.1 C 208 6.9, 214 8.2, 217 10.8 L 225 19.5 C 227 24.1, 228 28.8, 227 32.8 L 226 44.2 C 225 47.5, 223 50.8, 217 52.8 L 203 55.5 C 195 56.5, 186 56.8, 179 56.8 L 108 57.5 C 97 57.5, 86 57.1, 75 56.8 L 31 56.2 C 25 55.8, 18 54.9, 14 52.8 C 9.6 50.8, 7.5 47.5, 6.5 44.2 L 5.3 32.8 C 5.3 27.5, 5.3 22.2, 6.5 17.5 L 8.7 10.8 C 9.6 8.2, 11.8 6.9, 14 6 Z`;

/* ── Hand-Drawn sketchbook-ui Button (Wobbly border, Star doodle, Pencil underline) ─── */
export function SketchButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  style = {},
  colors,
}: {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  colors?: {
    bg?: string;
    stroke?: string;
    text?: string;
  };
}) {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  const bg = colors?.bg || "#1C1917";
  const stroke = colors?.stroke || (bg === "#1C1917" ? "#1C1917" : SK.border);
  const textColor = colors?.text || (bg === "#1C1917" ? "#FFFFFF" : SK.text);

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => !disabled && setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none border-none outline-none bg-transparent transition-all duration-300 ease-out group disabled:cursor-not-allowed ${className}`}
      style={{
        transform: disabled
          ? "rotate(-0.3deg)"
          : isHovered
          ? "translate(-2px, -2px) rotate(-1.5deg)"
          : "rotate(-0.8deg)",
        filter: disabled
          ? "drop-shadow(1px 2px 0px rgba(0,0,0,0.06)) grayscale(0.4) opacity(0.65)"
          : isHovered
          ? "drop-shadow(4px 5px 0px rgba(0,0,0,0.15)) drop-shadow(6px 8px 10px rgba(0,0,0,0.1)) saturate(1.1)"
          : "drop-shadow(2px 3px 0px rgba(0,0,0,0.12)) drop-shadow(4px 6px 8px rgba(0,0,0,0.08))",
        ...style,
      }}
    >
      {/* Hand-drawn SVG Frame with wobbly path, border and star doodle */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        viewBox="0 0 240 60"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        {/* Focus dashed outline ring */}
        {isFocused && !disabled && (
          <path
            d={BTN_BG_PATH}
            fill="none"
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray="4,3"
            opacity="0.4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {/* Button Background Surface */}
        <path
          d={BTN_BG_PATH}
          fill={disabled ? SK_DISABLED.bg : bg}
          stroke="none"
        />

        {/* Primary Hand-Drawn Border */}
        <path
          d={BTN_BD1_PATH}
          stroke={disabled ? SK_DISABLED.border : stroke}
          strokeWidth={isFocused ? 3.5 : 2.5}
          strokeDasharray="1,0.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={disabled ? 0.35 : isFocused ? 1 : isHovered ? 0.95 : 0.85}
          vectorEffect="non-scaling-stroke"
        />

        {/* Secondary Retraced Pencil Stroke */}
        <path
          d={BTN_BD2_PATH}
          stroke={disabled ? SK_DISABLED.border : stroke}
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={disabled ? 0.15 : 0.3}
          vectorEffect="non-scaling-stroke"
        />

        {/* Sparkle Star Doodle at Top-Right Corner */}
        <g opacity={disabled ? 0 : 0.75}>
          <path
            d="M 205 13 L 207 15 L 209 13 L 208 16 L 210 17 L 207 17.5 L 207 20 L 205 17.5 L 202 18 L 204 16 L 202 15 Z"
            stroke={bg === "#1C1917" ? "#F5EFEB" : stroke}
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>

      {/* Button Content Label & Pencil Underline */}
      <div
        className="relative z-10 w-full px-6 py-3 flex flex-col items-center justify-center font-medium transition-transform duration-200"
        style={{
          color: disabled ? SK_DISABLED.text : textColor,
          fontFamily: SK.headingFont,
          transform: isHovered && !disabled ? "scale(1.02)" : "scale(1)",
        }}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {children}
        </span>

        {/* Hand-drawn wavy pencil underline */}
        <svg
          className="w-24 h-2 mt-0.5 pointer-events-none transition-opacity duration-300"
          viewBox="0 0 100 8"
          fill="none"
          style={{ opacity: disabled ? 0 : isHovered ? 0.8 : 0.45 }}
          aria-hidden="true"
        >
          <path
            d="M 2 4 Q 25 2, 50 4 Q 75 6, 98 4"
            stroke={bg === "#1C1917" ? "#F5EFEB" : stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 3 5.5 Q 26 3.5, 51 5.5 Q 76 7.5, 97 5.5"
            stroke={bg === "#1C1917" ? "#F5EFEB" : stroke}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.5"
            fill="none"
          />
        </svg>
      </div>
    </button>
  );
}

/* ── Minimalist Sketch Back Button ───────────────────────────────── */
export function SketchBackButton({
  onClick,
  disabled = false,
  className = "",
  label = "Back",
}: {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#1C1917] hover:text-[#2563EB] disabled:opacity-30 transition-colors cursor-pointer select-none ${className}`}
      style={{ fontFamily: SK.headingFont }}
    >
      <span>←</span>
      <span>{label}</span>
    </button>
  );
}

/* ── sketchbook-ui Input Normalized Paths (400x50 viewBox) ────────────────── */
const INPUT_BD1_PATH = `M 7.5 6 C 9.5 4.8, 14.5 4.2, 19.5 4 L 148.8 3.8 C 173.8 3.8, 198.8 3.8, 223.8 4.2 L 348.8 4.8 C 361.3 5.2, 371.3 6.2, 378.8 8.2 C 387.5 10.2, 387.5 13.2, 390 18.2 L 390 37.3 C 388.8 41.6, 386.3 44.5, 380 45.9 L 348.8 47 C 323.8 47.3, 298.8 47.3, 273.8 47.3 L 123.8 47 C 98.8 47, 73.8 46.6, 48.8 46.3 L 18.1 45.9 C 11.9 45.2, 6.9 43, 4.4 39.5 L 3.1 10.9 C 3.8 8, 5.6 5.9, 7.5 6 Z`;
const INPUT_BD2_PATH = `M 8.5 6.5 C 10.5 5, 15.5 4.5, 20.5 4.3 L 150.6 4 C 175.6 4, 200.6 4, 225.6 4.5 L 350.6 5 C 363.1 5.5, 373.1 6.5, 380.6 8.5 C 389.4 10.5, 389.4 13.5, 391.9 18.5 L 391.9 37.5 C 390.6 41.8, 388.1 44.7, 381.9 46.1 L 350.6 47.2 C 325.6 47.5, 200.6 47.5, 125.6 47.2 L 19.4 46.1 C 13.1 45.4, 8.1 43.2, 5.6 39.7 L 4.4 11.1 C 5 8.2, 6.9 6.1, 8.5 6.5 Z`;
const INPUT_FOCUS_PATH = `M 6.5 5.5 C 8.5 4, 13.5 3.5, 18.5 3.5 L 147.5 3 C 172.5 3, 197.5 3, 222.5 3.5 L 347.5 4 C 360 4.5, 370 5.5, 377.5 7.5 L 388.8 36.8 C 385 41, 385 44, 378.8 45.4 L 347.5 46.5 C 322.5 46.8, 197.5 46.8, 122.5 46.5 L 16.9 45.4 C 10.6 44.7, 5.6 42.5, 3.1 39 L 1.9 10.4 C 2.5 7.5, 4.4 5.4, 6.5 5.5 Z`;

/* ── sketchbook-ui Hand-Drawn Input Frame (Ruled notebook line, wobbly border & focus tilt) ─── */
export function SketchInputFrame({
  children,
  className = "",
  style = {},
  isFocused: externalIsFocused,
  isError = false,
  isDisabled = false,
  strokeColor = SK.border,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  isFocused?: boolean;
  isError?: boolean;
  isDisabled?: boolean;
  strokeColor?: string;
}) {
  const [internalFocused, setInternalFocused] = React.useState(false);
  const isFocused = externalIsFocused !== undefined ? externalIsFocused : internalFocused;

  const borderCol = isError
    ? "#DC2626"
    : isFocused
    ? "#1C1917"
    : strokeColor || SK.border;

  return (
    <div
      onFocusCapture={() => setInternalFocused(true)}
      onBlurCapture={() => setInternalFocused(false)}
      className={`relative w-full rounded-xl transition-all duration-300 ease-out ${
        isDisabled ? "opacity-60" : ""
      } ${className}`}
      style={{
        transform: isDisabled
          ? "rotate(-0.1deg)"
          : isFocused
          ? "rotate(-0.8deg)"
          : "rotate(-0.3deg)",
        filter: isDisabled
          ? "drop-shadow(1px 2px 0px rgba(0,0,0,0.05)) grayscale(0.3)"
          : isFocused
          ? "drop-shadow(2px 3px 0px rgba(0,0,0,0.12)) drop-shadow(3px 5px 8px rgba(0,0,0,0.08))"
          : "drop-shadow(1px 2px 0px rgba(0,0,0,0.08)) drop-shadow(2px 3px 6px rgba(0,0,0,0.05))",
        ...style,
      }}
    >
      {/* Hand-Drawn sketchbook-ui Border & Ruled Line SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        viewBox="0 0 400 50"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        {/* Background Paper Surface Shape (Preserves white/clean surface for input readability) */}
        <path
          d={INPUT_BD1_PATH}
          fill="#FFFFFF"
          stroke="none"
        />

        {/* Notebook horizontal ruling line through middle */}
        <line
          x1="4"
          y1="25"
          x2="394"
          y2="25"
          stroke="#d4c5b0"
          strokeWidth="0.8"
          opacity="0.25"
          strokeDasharray="2,1"
          vectorEffect="non-scaling-stroke"
        />

        {/* Focus state dashed accent line */}
        {isFocused && !isDisabled && (
          <path
            d={INPUT_FOCUS_PATH}
            stroke={borderCol}
            strokeWidth="1.8"
            strokeDasharray="2,1"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.45"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {/* Primary Sketchy Border Stroke */}
        <path
          d={INPUT_BD1_PATH}
          stroke={borderCol}
          strokeWidth={isFocused ? 2.8 : 2}
          strokeDasharray="1.5,0.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isDisabled ? 0.3 : isFocused ? 0.95 : 0.8}
          vectorEffect="non-scaling-stroke"
        />

        {/* Secondary Retraced Pencil Line */}
        <path
          d={INPUT_BD2_PATH}
          stroke={borderCol}
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isDisabled ? 0.15 : 0.25}
          vectorEffect="non-scaling-stroke"
        />

        {/* Corner registration doodle circle */}
        <circle
          cx="375"
          cy="11"
          r="2.5"
          stroke={borderCol}
          strokeWidth="1"
          fill="none"
          opacity="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Input / Control element inside */}
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

/* ── Pencil Progress Bar (Graphite Hatch Scribble) ───────────────── */
export function SketchPencilProgress({
  current,
  total,
  className = "",
}: {
  current: number;
  total: number;
  className?: string;
}) {
  const percent = total > 0 ? Math.min(100, Math.max(0, (current / total) * 100)) : 0;

  return (
    <div className={`w-full relative py-1 ${className}`}>
      <div className="relative w-full h-1.5 bg-[#E8E3DA] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#1C1917] transition-all duration-300 rounded-full"
          style={{
            width: `${percent}%`,
            backgroundImage: `repeating-linear-gradient(45deg, #1C1917, #1C1917 3px, #2E2925 3px, #2E2925 6px)`,
          }}
        />
      </div>
    </div>
  );
}

// Alias for backwards compatibility
export function SketchProgress({
  value,
  max = 100,
}: {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  stroke?: string;
  fill?: string;
  fontFamily?: string;
}) {
  return <SketchPencilProgress current={value} total={max} />;
}

/* ── Hand-Drawn Paper Checkbox ───────────────────────────────────── */
export function SketchCheckboxFrame({
  checked = false,
  onChange,
  label,
  disabled = false,
  id,
  className = "",
}: {
  checked?: boolean;
  onChange?: (val: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  strokeColor?: string;
  id?: string;
  className?: string;
}) {
  const inner = (
    <div
      className={`size-5.5 rounded-md border-[1.8px] flex items-center justify-center shrink-0 transition-all duration-150 ${
        checked
          ? "border-[#1C1917] bg-[#1C1917] text-white shadow-[1px_1px_0px_rgba(36,32,29,0.15)]"
          : "border-[#24201D]/60 bg-white group-hover:border-[#1C1917]"
      }`}
    >
      {checked && (
        <svg
          className="size-3.5"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="3 8 6.5 12 13 4" />
        </svg>
      )}
    </div>
  );

  // If used as pure visual indicator without id or onChange
  if (!id && !onChange && !label) {
    return (
      <div className={`inline-flex items-center shrink-0 ${disabled ? "opacity-50" : ""} ${className}`} aria-hidden="true">
        {inner}
      </div>
    );
  }

  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center gap-3 cursor-pointer select-none group ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${className}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="sr-only"
      />
      {inner}
      {label && <span className="text-sm sm:text-base font-normal text-[#1C1917]">{label}</span>}
    </label>
  );
}

/* ── Hand-Drawn Paper Radio ──────────────────────────────────────── */
export function SketchRadioFrame({
  checked = false,
  onChange,
  label,
  disabled = false,
  id,
  name,
  className = "",
}: {
  checked?: boolean;
  onChange?: () => void;
  label?: React.ReactNode;
  disabled?: boolean;
  strokeColor?: string;
  id?: string;
  name?: string;
  className?: string;
}) {
  const inner = (
    <div
      className={`size-5 rounded-full border-[1.8px] flex items-center justify-center shrink-0 transition-all duration-150 ${
        checked
          ? "border-[#1C1917] bg-white shadow-[1px_1px_0px_rgba(36,32,29,0.1)]"
          : "border-[#24201D]/60 bg-white group-hover:border-[#1C1917]"
      }`}
    >
      {checked && (
        <div className="size-2.5 rounded-full bg-[#1C1917] animate-in zoom-in-75 duration-150" />
      )}
    </div>
  );

  // If used as pure visual indicator without id or onChange
  if (!id && !onChange && !label) {
    return (
      <div className={`inline-flex items-center shrink-0 ${disabled ? "opacity-50" : ""} ${className}`} aria-hidden="true">
        {inner}
      </div>
    );
  }

  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center gap-3 cursor-pointer select-none group ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${className}`}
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
      {inner}
      {label && <span className="text-sm sm:text-base font-normal text-[#1C1917]">{label}</span>}
    </label>
  );
}

/* ── Scale-Independent Wobbly Card Paths (1000x1000 Normalized Box) ─ */
const CARD_BD1_PATH = `M 12 14 C 250 11, 500 16, 750 12 L 988 14 C 990 250, 986 500, 989 750 L 987 986 C 750 989, 500 984, 250 988 L 12 986 C 10 750, 15 500, 11 250 Z`;
const CARD_BD2_PATH = `M 14 16 C 260 14, 510 18, 760 15 L 986 16 C 988 260, 984 510, 987 760 L 985 984 C 760 987, 510 982, 260 986 L 14 984 C 12 760, 17 510, 13 260 Z`;

/* ── Clean Paper Choice Card (sketchbook-ui Wobbly Border) ────────── */
export function SketchCardFrame({
  children,
  isSelected = false,
  onClick,
  className = "",
  style = {},
  role,
  tabIndex,
  onKeyDown,
  strokeColor: customStrokeColor,
}: {
  children: React.ReactNode;
  isSelected?: boolean;
  onClick?: (e?: React.MouseEvent) => void;
  className?: string;
  style?: React.CSSProperties;
  role?: string;
  tabIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  strokeColor?: string;
}) {
  const strokeColor = customStrokeColor || (isSelected ? "#1C1917" : "#24201D");

  return (
    <div
      role={role}
      aria-checked={role ? isSelected : undefined}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={`relative w-full cursor-pointer select-none rounded-xl transition-all duration-200 p-3.5 sm:p-4 outline-none ${
        isSelected
          ? "bg-[#FFFDF7] -translate-y-0.5"
          : "bg-white hover:bg-[#FDFBF7] hover:-translate-y-0.5"
      } ${className}`}
      style={{
        filter: isSelected
          ? "drop-shadow(2px 3px 0px rgba(36,32,29,0.16)) drop-shadow(3px 4px 6px rgba(36,32,29,0.06))"
          : "drop-shadow(1px 2px 0px rgba(36,32,29,0.06)) drop-shadow(2px 3px 4px rgba(36,32,29,0.03))",
        ...style,
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d={CARD_BD1_PATH}
          stroke={strokeColor}
          strokeWidth={isSelected ? 2.4 : 1.75}
          strokeDasharray="1.5,0.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isSelected ? 0.95 : 0.65}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={CARD_BD2_PATH}
          stroke={strokeColor}
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isSelected ? 0.35 : 0.2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}

/* ── Sketch Underline ────────────────────────────────────────────── */
export function SketchUnderline({
  width = 120,
  height = 8,
  stroke = SK.border,
  opacity = 0.8,
}: {
  width?: number;
  height?: number;
  stroke?: string;
  opacity?: number;
}) {
  const w = width;
  const h = height;
  const path1 = `M 2 ${h * 0.5} Q ${w * 0.3} ${h * 0.2}, ${w * 0.6} ${h * 0.7} Q ${w * 0.85} ${h * 0.9}, ${w - 2} ${h * 0.4}`;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      style={{ display: "block", overflow: "visible" }}
      aria-hidden="true"
    >
      <path
        d={path1}
        stroke={stroke}
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        opacity={opacity}
      />
    </svg>
  );
}

/* ── Sketch Divider ──────────────────────────────────────────────── */
export function SketchDivider({
  color = "#24201D",
  strokeWidth = 1.2,
  className = "",
}: {
  orientation?: "horizontal" | "vertical";
  variant?: string;
  color?: string;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <div
      className={`w-full flex items-center my-3 ${className}`}
      aria-hidden="true"
    >
      <div
        className="w-full border-t border-dashed"
        style={{ borderColor: color, borderWidth: strokeWidth, opacity: 0.35 }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   AUTHENTIC HAND-DRAWN SVG DOODLES (MATCHING REFERENCE IMAGE)
   ═══════════════════════════════════════════════════════════════════ */

/* 1. Paper Airplane with Trailing Dashed Flight Trail (Classic Header) */
export function SketchAirplaneDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`inline-block text-[#1C1917] shrink-0 ${className}`}
      width="44"
      height="28"
      viewBox="0 0 44 28"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Dashed flight trail */}
      <path
        d="M 2 22 C 8 21, 14 19, 20 15"
        strokeWidth="1.3"
        strokeDasharray="2.5 3"
        opacity="0.65"
      />
      {/* Paper airplane body */}
      <path
        d="M 23 13 L 41 3 L 32 24 L 27 17 L 23 13 Z"
        strokeWidth="1.6"
        fill="#FFFFFF"
      />
      {/* Center crease */}
      <path d="M 41 3 L 27 17" strokeWidth="1.3" />
      {/* Wing fold */}
      <path d="M 27 17 L 29 21 L 32 24" strokeWidth="1.3" />
    </svg>
  );
}

/* 2. Steaming Coffee Cup with Sunburst Ticks (Conversational Welcome) */
export function SketchCoffeeCupDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`mx-auto text-[#1C1917] ${className}`}
      width="84"
      height="74"
      viewBox="0 0 84 74"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Sunburst tick marks radiating outward */}
      <line x1="42" y1="4" x2="42" y2="10" strokeWidth="1.5" opacity="0.65" />
      <line x1="24" y1="10" x2="29" y2="15" strokeWidth="1.5" opacity="0.65" />
      <line x1="60" y1="10" x2="55" y2="15" strokeWidth="1.5" opacity="0.65" />
      <line x1="14" y1="26" x2="20" y2="28" strokeWidth="1.5" opacity="0.65" />
      <line x1="70" y1="26" x2="64" y2="28" strokeWidth="1.5" opacity="0.65" />

      {/* Steam Wisps */}
      <path d="M 37 22 C 35 18, 39 15, 37 12" strokeWidth="1.5" opacity="0.75" />
      <path d="M 45 22 C 47 17, 43 14, 45 11" strokeWidth="1.5" opacity="0.75" />

      {/* Coffee Mug Body */}
      <path
        d="M 27 26 L 29 58 C 29 61, 32 63, 42 63 C 52 63, 55 61, 55 58 L 57 26 Z"
        strokeWidth="2"
        fill="#FDFBF7"
      />
      {/* Mug rim */}
      <ellipse cx="42" cy="26" rx="15" ry="3" strokeWidth="2" fill="#F4EFE6" />

      {/* Mug Handle */}
      <path
        d="M 56 32 C 65 32, 66 48, 55 49"
        strokeWidth="2"
      />

      {/* Label patch on mug */}
      <circle cx="42" cy="44" r="5.5" strokeWidth="1.2" fill="#FFFFFF" />
      <text
        x="42"
        y="47.5"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="bold"
        fill="#1C1917"
        stroke="none"
        fontFamily="var(--font-patrick-hand), 'Patrick Hand', cursive"
      >
        1
      </text>
    </svg>
  );
}

/* 3. Sunburst Stamp with Checkmark (Classic Mode Success) */
export function SketchCheckmarkStampDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`mx-auto text-[#1C1917] ${className}`}
      width="96"
      height="96"
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Radiating sunburst ticks */}
      <line x1="48" y1="6" x2="48" y2="14" strokeWidth="1.8" opacity="0.65" />
      <line x1="75" y1="18" x2="69" y2="24" strokeWidth="1.8" opacity="0.65" />
      <line x1="90" y1="48" x2="82" y2="48" strokeWidth="1.8" opacity="0.65" />
      <line x1="75" y1="78" x2="69" y2="72" strokeWidth="1.8" opacity="0.65" />
      <line x1="48" y1="90" x2="48" y2="82" strokeWidth="1.8" opacity="0.65" />
      <line x1="21" y1="78" x2="27" y2="72" strokeWidth="1.8" opacity="0.65" />
      <line x1="6" y1="48" x2="14" y2="48" strokeWidth="1.8" opacity="0.65" />
      <line x1="21" y1="18" x2="27" y2="24" strokeWidth="1.8" opacity="0.65" />

      {/* Hand-drawn circular stamp boundary */}
      <circle
        cx="48"
        cy="48"
        r="27"
        strokeWidth="2.2"
        fill="#FDFBF7"
      />
      <circle
        cx="48.5"
        cy="48.5"
        r="26.5"
        strokeWidth="1"
        opacity="0.3"
      />

      {/* Bold Hand-drawn checkmark */}
      <path
        d="M 37 48 L 44 56 L 60 37"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* 4. Mountain Peak with Flag (Conversational Mode Success) */
export function SketchMountainFlagDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`mx-auto text-[#1C1917] ${className}`}
      width="116"
      height="92"
      viewBox="0 0 116 92"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Radiating sunburst ticks */}
      <line x1="26" y1="24" x2="32" y2="30" strokeWidth="1.4" opacity="0.55" />
      <line x1="58" y1="6" x2="58" y2="13" strokeWidth="1.4" opacity="0.55" />
      <line x1="86" y1="22" x2="80" y2="28" strokeWidth="1.4" opacity="0.55" />

      {/* Small background peak left */}
      <path d="M 20 72 L 40 40 L 54 60" strokeWidth="1.8" fill="#F4EFE6" />
      {/* Small background peak right */}
      <path d="M 66 60 L 84 36 L 100 72" strokeWidth="1.8" fill="#F4EFE6" />

      {/* Foreground main mountain */}
      <path
        d="M 32 75 L 62 20 L 92 75 Z"
        strokeWidth="2.2"
        fill="#FDFBF7"
      />

      {/* Snowcap zigzag */}
      <path
        d="M 50 40 L 56 44 L 62 38 L 68 46 L 74 41"
        strokeWidth="1.6"
      />

      {/* Shading hatch lines on right slope */}
      <line x1="63" y1="25" x2="69" y2="36" strokeWidth="1.2" opacity="0.6" />
      <line x1="66" y1="34" x2="74" y2="46" strokeWidth="1.2" opacity="0.6" />
      <line x1="70" y1="44" x2="80" y2="58" strokeWidth="1.2" opacity="0.6" />
      <line x1="74" y1="54" x2="86" y2="70" strokeWidth="1.2" opacity="0.6" />

      {/* Ground horizon line */}
      <path d="M 10 75 L 106 75" strokeWidth="1.8" />

      {/* Flagpole & Flag on top peak */}
      <line x1="62" y1="20" x2="62" y2="10" strokeWidth="1.8" />
      <path d="M 62 10 L 73 14 L 62 18 Z" strokeWidth="1.4" fill="#2563EB" stroke="#1C1917" />
    </svg>
  );
}

/* ── Hand-Drawn Notebook Accordion Components ────────────────────── */
export { Accordion, AccordionItem } from "./SketchAccordion";
export type { AccordionProps, AccordionItemProps, AccordionColors, AccordionTypography } from "./SketchAccordion";

