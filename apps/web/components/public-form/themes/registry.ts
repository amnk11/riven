import React from "react";
import type { ClassicThemeProps, ConversationalThemeProps } from "~/components/public-form/types";

// Classic Themes
import { ModernMinimalTheme } from "./classic/ModernMinimalTheme";
import { SketchTheme } from "./classic/SketchTheme";
import { CorporateTheme } from "./classic/CorporateTheme";
import { NeoBrutalistTheme } from "./classic/NeoBrutalistTheme";
import { ClassicJapaneseTheme } from "./classic/ClassicJapaneseTheme";

// Conversational Themes
import { TypeformModernTheme } from "./conversational/TypeformModernTheme";
import { MinimalFloatTheme } from "./conversational/MinimalFloatTheme";
import { DarkCommandTheme } from "./conversational/DarkCommandTheme";
import { SketchConversationalTheme } from "./conversational/SketchConversationalTheme";
import { NeoBrutalistConversationalTheme } from "./conversational/NeoBrutalistConversationalTheme";

export type ClassicThemeComponent = React.ComponentType<ClassicThemeProps>;
export type ConversationalThemeComponent = React.ComponentType<ConversationalThemeProps>;

const CLASSIC_THEME_REGISTRY: Record<string, ClassicThemeComponent> = {
  "modern-minimal": ModernMinimalTheme,
  "sketch": SketchTheme,
  "corporate": CorporateTheme,
  "neo-brutalist": NeoBrutalistTheme,
  "classic-japanese": ClassicJapaneseTheme,
};

const CONVERSATIONAL_THEME_REGISTRY: Record<string, ConversationalThemeComponent> = {
  "typeform-modern": TypeformModernTheme,
  "minimal-float": MinimalFloatTheme,
  "dark-command": DarkCommandTheme,
  "sketch": SketchConversationalTheme,
  "neo-brutalist": NeoBrutalistConversationalTheme,
};

/**
 * Resolves the appropriate Classic theme component based on the template ID.
 * Defaults to ModernMinimalTheme if not found.
 */
export function getClassicTheme(templateId?: string): ClassicThemeComponent {
  if (!templateId) return ModernMinimalTheme;
  return CLASSIC_THEME_REGISTRY[templateId] || ModernMinimalTheme;
}

/**
 * Resolves the appropriate Conversational theme component based on the template ID.
 * Defaults to TypeformModernTheme if not found.
 */
export function getConversationalTheme(templateId?: string): ConversationalThemeComponent {
  if (!templateId) return TypeformModernTheme;
  return CONVERSATIONAL_THEME_REGISTRY[templateId] || TypeformModernTheme;
}
