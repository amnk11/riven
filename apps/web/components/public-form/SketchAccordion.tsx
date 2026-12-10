"use client";

import React, { useState, useId } from "react";
import { SK } from "./SketchPrimitives";

export interface AccordionColors {
  bg?: string;
  bgOverlay?: string;
  stroke?: string;
  text?: string;
  numberColor?: string;
  lineColor?: string;
}

export interface AccordionTypography {
  titleSize?: string;
  titleWeight?: string | number;
  contentSize?: string;
  fontFamily?: string;
}

export interface AccordionProps {
  children: React.ReactNode;
  maxWidth?: string;
  className?: string;
}

export interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  number?: number;
  defaultOpen?: boolean;
  showNumber?: boolean;
  showBorder?: boolean;
  showLines?: boolean;
  colors?: AccordionColors;
  typography?: AccordionTypography;
  className?: string;
}

// ── Accordion Root Container ──
export function Accordion({
  children,
  maxWidth = "700px",
  className = "",
}: AccordionProps) {
  return (
    <div
      className={`w-full flex flex-col gap-3 ${className}`}
      style={{ maxWidth }}
    >
      {children}
    </div>
  );
}

// ── sketchbook-ui Hand-Drawn Arrow Doodle (Rotates 90° when open) ──
function SketchArrow({ isOpen, strokeColor }: { isOpen: boolean; strokeColor: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-300 ease-out shrink-0 ${
        isOpen ? "rotate-90" : "rotate-0"
      }`}
      aria-hidden="true"
    >
      <path d="M 7 4 L 16 12 L 7 20" />
      <path d="M 6 12 L 15 12" opacity="0.6" strokeWidth="1.5" />
    </svg>
  );
}

// ── AccordionItem Component ──
export function AccordionItem({
  title,
  children,
  number,
  defaultOpen = false,
  showNumber = true,
  showBorder = true,
  showLines = true,
  colors,
  typography,
  className = "",
}: AccordionItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

  const bg = colors?.bg || "#FDFBF7";
  const bgOverlay = colors?.bgOverlay || "#F7F3EB";
  const stroke = colors?.stroke || SK.border;
  const text = colors?.text || SK.text;
  const numberColor = colors?.numberColor || "#2563EB";
  const lineColor = colors?.lineColor || "rgba(36, 32, 29, 0.08)";

  const titleSize = typography?.titleSize || "1.15rem";
  const titleWeight = typography?.titleWeight || 600;
  const contentSize = typography?.contentSize || "0.95rem";
  const fontFamily = typography?.fontFamily || SK.headingFont;

  return (
    <div
      className={`relative w-full rounded-2xl transition-all duration-200 ${
        showBorder ? "shadow-[2px_3px_0px_rgba(36,32,29,0.06)]" : ""
      } ${className}`}
      style={{
        backgroundColor: isOpen ? bgOverlay : bg,
        color: text,
      }}
    >
      {/* Hand-Drawn Wobbly Border */}
      {showBorder && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 8 9 C 250 7.5, 500 10.5, 750 8.5 L 992 9 C 993.5 250, 990.5 500, 992.5 750 L 992 991 C 750 992.5, 500 989.5, 250 991.5 L 8 991 C 6.5 750, 9.5 500, 7.5 250 Z"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1,0.5"
            fill="none"
            vectorEffect="non-scaling-stroke"
            opacity="0.85"
          />
          <path
            d="M 120 992 C 340 990.5, 620 993, 890 991"
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.3"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {/* Header / Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          {showNumber && number !== undefined && (
            <span
              className="inline-flex items-center justify-center size-7 rounded-full border-[1.5px] border-current font-bold text-sm shrink-0"
              style={{
                color: numberColor,
                borderColor: numberColor,
              }}
            >
              {number}
            </span>
          )}
          <span
            className="truncate"
            style={{
              fontSize: titleSize,
              fontWeight: titleWeight,
              fontFamily,
            }}
          >
            {title}
          </span>
        </div>

        {/* 90° Rotating Hand-Drawn Arrow */}
        <SketchArrow isOpen={isOpen} strokeColor={stroke} />
      </button>

      {/* Smooth Grid-Based Animation for Expand/Collapse */}
      <div
        id={contentId}
        role="region"
        className="grid transition-all duration-300 ease-out"
        style={{
          gridTemplateRows: isOpen ? "1fr" : "0fr",
        }}
      >
        <div className="overflow-hidden min-h-0">
          <div
            className={`px-5 pb-5 pt-2 relative ${
              showLines ? "border-t border-dashed" : ""
            }`}
            style={{
              borderColor: lineColor,
              backgroundImage: showLines
                ? `repeating-linear-gradient(0deg, transparent, transparent 27px, ${lineColor} 28px)`
                : "none",
              lineHeight: "28px",
              fontSize: contentSize,
            }}
          >
            {/* Left Margin Line (Red Notebook Ruling) */}
            {showLines && (
              <div
                className="absolute top-0 bottom-0 left-9 w-[1.5px] pointer-events-none opacity-40"
                style={{ backgroundColor: "#DC2626" }}
                aria-hidden="true"
              />
            )}
            <div className={showLines ? "pl-7" : ""}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
