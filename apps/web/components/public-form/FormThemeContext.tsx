"use client";

import React, { createContext, useContext, useMemo } from "react";

export type FormThemeConfig = {
  id?: string;
  name?: string;
  templateId?: string;
  backgroundColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  borderColor?: string;
  primaryColor?: string;
  fontFamily?: string;
  accentBadge?: string;
  buttonVariant?: string;
  backgroundPattern?: string;
  headerIcon?: string;
};

export type ComputedTheme = {
  templateId: string;
  isDark: boolean;
  surfaceBg: string;
  bodyBg: string;
  textColor: string;
  mutedTextColor: string;
  placeholderColor: string;
  borderColor: string;
  borderHoverColor: string;
  primaryColor: string;
  primaryForeground: string;
  inputBg: string;
  cardBg: string;
  cardSelectedBg: string;
  cardSelectedBorder: string;
  errorColor: string;
  fontFamily: string;
  accentBadge?: string;
  neuShadowRaised: string;
  neuShadowRaisedSm: string;
  neuShadowInset: string;
  neuShadowPressed: string;
  neuShadowGlow: string;
  styleObject: Record<string, string>;
};

const FormThemeContext = createContext<ComputedTheme | null>(null);

function parseHex(color?: string): { r: number; g: number; b: number } | null {
  if (!color || color === "transparent") return null;
  let hex = color.replace("#", "").trim();
  if (hex.length === 3)
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  if (hex.length !== 6) return null;
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  return { r, g, b };
}

function getWCAGLuminance(color?: string): number {
  const rgb = parseHex(color);
  if (!rgb) return 0.5;
  const channel = (val: number) => {
    const s = val / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const rs = channel(rgb.r);
  const gs = channel(rgb.g);
  const bs = channel(rgb.b);
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function computeTheme(themeConfig?: FormThemeConfig | null): ComputedTheme {
  const cfg = themeConfig || {};
  const templateId = cfg.templateId || "modern-minimal";

  // Template-aware default backgrounds if not explicitly configured
  let defaultBodyBg = "#FAFAFA";
  let defaultSurfaceBg = "#ffffff";

  if (templateId === "dark-command") {
    defaultBodyBg = "#000000";
    defaultSurfaceBg = "#000000";
  } else if (templateId === "sketch") {
    defaultBodyBg = "#F9F6F0";
    defaultSurfaceBg = "#FDFBF7";
  } else if (templateId === "neo-brutalist") {
    defaultBodyBg = "#F5F1E8";
    defaultSurfaceBg = "#FFFFFF";
  } else if (templateId === "minimal-float") {
    defaultBodyBg = "#F8FAFC";
    defaultSurfaceBg = "rgba(255, 255, 255, 0.85)";
  } else if (templateId === "classic-japanese") {
    defaultBodyBg = "#EFEBE1";
    defaultSurfaceBg = "rgba(253, 251, 247, 0.95)";
  } else if (templateId === "corporate") {
    defaultBodyBg = "#FAFAFA";
    defaultSurfaceBg = "#FFFFFF";
  } else if (templateId === "modern-minimal" || templateId === "typeform-modern") {
    defaultBodyBg = "#FAFAFA";
    defaultSurfaceBg = "#FFFFFF";
  }

  const isLegacyDarkModern =
    (templateId === "modern-minimal" || templateId === "typeform-modern" || templateId === "minimal-float") &&
    (cfg.backgroundColor === "#0D0F10" || cfg.surfaceColor === "#131618" || cfg.backgroundColor === "#090D14" || cfg.backgroundColor === "#090B0D");

  const isTerminalBleed =
    templateId !== "dark-command" &&
    (cfg.backgroundColor === "#000000" ||
      cfg.surfaceColor === "#0D0F10" ||
      cfg.surfaceColor === "#000000" ||
      cfg.primaryColor?.toLowerCase() === "#05ce91" ||
      cfg.borderColor === "#1E293B" ||
      cfg.borderColor === "#1e293b" ||
      cfg.accentBadge === "Terminal CLI");

  const surfaceBg = isLegacyDarkModern
    ? (templateId === "minimal-float" ? "rgba(255, 255, 255, 0.85)" : "#FFFFFF")
    : isTerminalBleed && (cfg.surfaceColor === "#0D0F10" || cfg.surfaceColor === "#000000" || cfg.backgroundColor === "#000000")
      ? defaultSurfaceBg
      : (cfg.surfaceColor || (cfg.backgroundColor ? cfg.backgroundColor : defaultSurfaceBg));

  const bodyBg = isLegacyDarkModern
    ? (templateId === "minimal-float" ? "#F8FAFC" : "#FAFAFA")
    : isTerminalBleed && cfg.backgroundColor === "#000000"
      ? defaultBodyBg
      : (cfg.backgroundColor || defaultBodyBg);

  const surfaceLum = getWCAGLuminance(surfaceBg);
  const isDark = surfaceLum < 0.2 || templateId === "dark-command";

  // Primary font family defaults
  const isTerminalFont =
    isTerminalBleed &&
    (cfg.fontFamily?.includes("Geist Mono") ||
      cfg.fontFamily?.includes("monospace") ||
      cfg.fontFamily?.includes("IBM Plex Mono"));
  const effectiveFontFamily = isTerminalFont ? undefined : cfg.fontFamily;

  const fontFamily =
    templateId === "sketch"
      ? "var(--font-geist-sans), var(--font-manrope), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      : templateId === "dark-command"
        ? "var(--font-geist-mono), 'IBM Plex Mono', 'Geist Mono', 'JetBrains Mono', monospace"
        : templateId === "minimal-float"
          ? "var(--font-manrope), var(--font-geist-sans), 'Plus Jakarta Sans', sans-serif"
          : templateId === "classic-japanese"
            ? "var(--font-cormorant-garamond), 'Cormorant Garamond', serif"
            : templateId === "corporate"
              ? "var(--font-inter), 'Inter', sans-serif"
              : effectiveFontFamily === "Cormorant Garamond"
                ? "var(--font-cormorant-garamond), 'Cormorant Garamond', serif"
                : effectiveFontFamily && effectiveFontFamily !== "Inter" && effectiveFontFamily !== "Outfit"
                  ? effectiveFontFamily
                  : "var(--font-manrope), var(--font-geist-sans), sans-serif";

  // Determine text color with WCAG AA compliance
  const isTerminalText = isTerminalBleed && (cfg.textColor === "#F1EFEA" || cfg.textColor === "#f1f5f9");
  let textColor = isLegacyDarkModern && (cfg.textColor === "#F1EFEA" || cfg.textColor === "#F4F6F8")
    ? (templateId === "minimal-float" ? "#0F172A" : "#18181B")
    : isTerminalText
      ? undefined
      : cfg.textColor;
  if (!textColor) {
    textColor =
      templateId === "sketch"
        ? "#1c1917"
        : templateId === "neo-brutalist"
          ? "#000000"
          : templateId === "dark-command"
            ? "#f1f5f9"
            : templateId === "minimal-float"
              ? isDark ? "#F4F6F8" : "#0F172A"
              : templateId === "classic-japanese"
                ? "#2C2A29"
                : templateId === "corporate" || templateId === "modern-minimal" || templateId === "typeform-modern"
                  ? "#18181B"
                  : isDark
                    ? "#FAFAFA"
                    : "#18181B";
  }

  // Determine muted text color
  const isTerminalMuted = isTerminalBleed && (cfg.mutedTextColor === "#9A9D96" || cfg.mutedTextColor === "#94a3b8" || cfg.mutedTextColor === "#94A3B8");
  let mutedTextColor = isLegacyDarkModern && (cfg.mutedTextColor === "#9A9D96" || cfg.mutedTextColor === "#A1A1AA")
    ? (templateId === "minimal-float" ? "#64748B" : "#71717A")
    : isTerminalMuted
      ? undefined
      : cfg.mutedTextColor;
  if (!mutedTextColor) {
    mutedTextColor =
      templateId === "sketch"
        ? "#57534E"
        : templateId === "neo-brutalist"
          ? "#52525B"
          : templateId === "dark-command"
            ? "#94a3b8"
            : templateId === "minimal-float"
              ? isDark ? "#A1A1AA" : "#64748B"
              : templateId === "classic-japanese"
                ? "#6D6864"
                : templateId === "corporate"
                  ? "#71717A"
                  : isDark
                    ? "#A1A1AA"
                    : "#71717A";
  }

  const placeholderColor =
    templateId === "sketch"
      ? "#8C857B"
      : templateId === "neo-brutalist"
        ? "rgba(0, 0, 0, 0.45)"
        : templateId === "dark-command"
          ? "#64748b"
          : templateId === "minimal-float"
            ? isDark ? "rgba(244, 246, 248, 0.4)" : "rgba(100, 116, 139, 0.6)"
            : templateId === "classic-japanese"
              ? "rgba(44, 42, 41, 0.45)"
              : templateId === "corporate"
                ? "rgba(113, 113, 122, 0.55)"
                : isDark
                  ? "rgba(250, 250, 250, 0.45)"
                  : "rgba(113, 113, 122, 0.55)";

  // Soft border color
  const isTerminalBorder = isTerminalBleed && (cfg.borderColor === "#1E293B" || cfg.borderColor === "#1e293b");
  const borderColor =
    (isLegacyDarkModern && (cfg.borderColor?.includes("241, 239, 234") || cfg.borderColor?.includes("255, 255, 255"))) ? (templateId === "minimal-float" ? "rgba(226, 232, 240, 0.8)" : "#E4E4E7") :
    isTerminalBorder ? (templateId === "minimal-float" ? "rgba(226, 232, 240, 0.8)" : "#E4E4E7") : (
      cfg.borderColor ||
      (templateId === "sketch"
        ? "#24201D"
        : templateId === "neo-brutalist"
          ? "#000000"
          : templateId === "dark-command"
            ? "#1e293b"
            : templateId === "minimal-float"
              ? isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(226, 232, 240, 0.8)"
              : templateId === "classic-japanese"
                ? "rgba(44, 42, 41, 0.08)"
                : templateId === "corporate" || templateId === "modern-minimal" || templateId === "typeform-modern"
                  ? "#E4E4E7"
                  : isDark
                    ? "rgba(255, 255, 255, 0.12)"
                    : "#E4E4E7")
    );
  const borderHoverColor =
    templateId === "sketch"
      ? "#1c1917"
      : templateId === "neo-brutalist"
        ? "#000000"
        : templateId === "dark-command"
          ? "#334155"
          : templateId === "minimal-float"
            ? isDark ? "rgba(161, 161, 170, 0.5)" : "rgba(82, 82, 91, 0.5)"
            : templateId === "classic-japanese"
              ? "rgba(44, 42, 41, 0.25)"
              : templateId === "corporate"
                ? "#A1A1AA"
                : isDark
                  ? "rgba(255, 255, 255, 0.22)"
                  : "#D4D4D8";

  // Primary brand color & WCAG compliant foreground calculation
  const isLegacyBlue =
    cfg.primaryColor &&
    ["#3b82f6", "#0284c7", "#0f172a", "#2563eb", "#38bdf8", "#1d4ed8", "#5b8def", "#5b7cfa"].includes(
      cfg.primaryColor.toLowerCase(),
    ) &&
    ["minimal-float", "corporate", "modern-minimal", "typeform-modern"].includes(templateId);

  const isLegacyDarkModernPrimary =
    isLegacyDarkModern && (cfg.primaryColor === "#ffffff" || cfg.primaryColor === "#F1EFEA");

  const isTerminalBleedPrimary = isTerminalBleed && cfg.primaryColor?.toLowerCase() === "#05ce91";

  const primaryColor =
    (isLegacyBlue || isLegacyDarkModernPrimary || isTerminalBleedPrimary ? (isDark ? "#ffffff" : "#18181B") : cfg.primaryColor) ||
    (templateId === "sketch"
      ? "#1c1917"
      : templateId === "neo-brutalist"
        ? "#FFDC58"
        : templateId === "dark-command"
          ? "#05CE91"
          : templateId === "classic-japanese"
            ? "#B74C45"
            : isDark
              ? "#ffffff"
              : "#18181B");
  const primaryLum = getWCAGLuminance(primaryColor);
  // White luminance = 1.0, Dark (#18181b) luminance ~ 0.01. Compare contrast ratios
  const contrastWithWhite = (1.0 + 0.05) / (primaryLum + 0.05);
  const contrastWithDark = (primaryLum + 0.05) / (0.01 + 0.05);
  const primaryForeground = contrastWithWhite >= contrastWithDark ? "#ffffff" : "#18181B";

  // Ambient Surface Shadows
  const neuShadowRaised = isDark
    ? "0 20px 50px -12px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.1)"
    : "0 20px 50px -12px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.7)";
  const neuShadowRaisedSm = isDark
    ? "0 8px 24px -4px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.08)"
    : "0 8px 24px -4px rgba(0, 0, 0, 0.04), inset 0 1px 1px rgba(255, 255, 255, 0.6)";
  const neuShadowInset = "none";
  const neuShadowPressed = isDark
    ? "inset 0 1px 2px rgba(0, 0, 0, 0.4)"
    : "inset 0 1px 2px rgba(0, 0, 0, 0.06)";

  const neuShadowGlow = `0 0 20px ${primaryColor}30`;

  const inputBg = isDark ? "rgba(255, 255, 255, 0.05)" : "#ffffff";
  const cardBg = surfaceBg;
  const cardSelectedBg = isDark ? `${primaryColor}22` : `${primaryColor}14`;
  const cardSelectedBorder = primaryColor;
  const errorColor = isDark ? "#f87171" : "#e11d48";

  const styleObject: Record<string, string> = {
    "--form-surface-bg": surfaceBg,
    "--form-body-bg": bodyBg,
    "--form-text": textColor,
    "--form-text-muted": mutedTextColor,
    "--form-text-placeholder": placeholderColor,
    "--form-border": borderColor,
    "--form-border-hover": borderHoverColor,
    "--form-primary": primaryColor,
    "--form-primary-fg": primaryForeground,
    "--form-input-bg": inputBg,
    "--form-card-bg": cardBg,
    "--form-card-selected-bg": cardSelectedBg,
    "--form-card-selected-border": cardSelectedBorder,
    "--form-error": errorColor,
    "--form-font-family": fontFamily,
    "--neu-shadow-raised": neuShadowRaised,
    "--neu-shadow-raised-sm": neuShadowRaisedSm,
    "--neu-shadow-inset": neuShadowInset,
    "--neu-shadow-pressed": neuShadowPressed,
    "--neu-shadow-glow": neuShadowGlow,
    fontFamily: fontFamily,
  };

  return {
    templateId,
    isDark,
    surfaceBg,
    bodyBg,
    textColor,
    mutedTextColor,
    placeholderColor,
    borderColor,
    borderHoverColor,
    primaryColor,
    primaryForeground,
    inputBg,
    cardBg,
    cardSelectedBg,
    cardSelectedBorder,
    errorColor,
    fontFamily,
    accentBadge: isTerminalBleed && cfg.accentBadge === "Terminal CLI" ? undefined : cfg.accentBadge,
    neuShadowRaised,
    neuShadowRaisedSm,
    neuShadowInset,
    neuShadowPressed,
    neuShadowGlow,
    styleObject,
  };
}

export function FormThemeProvider({
  themeConfig,
  children,
}: {
  themeConfig?: FormThemeConfig | null;
  children: React.ReactNode;
}) {
  const computed = useMemo(() => computeTheme(themeConfig), [themeConfig]);

  return (
    <FormThemeContext.Provider value={computed}>
      <div style={computed.styleObject} className="w-full flex justify-center">
        {children}
      </div>
    </FormThemeContext.Provider>
  );
}

export function useFormTheme(): ComputedTheme {
  const ctx = useContext(FormThemeContext);
  if (!ctx) {
    return computeTheme(null);
  }
  return ctx;
}
