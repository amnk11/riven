/**
 * Riven Comparison Page — Competitor Registry
 *
 * To add a new competitor:
 * 1. Create a new file in lib/compare/<slug>.ts
 * 2. Export a CompetitorConfig from it
 * 3. Add it to the COMPETITORS map below
 *
 * The dynamic route /compare/[competitor] and the sitemap
 * both derive their data from this registry automatically.
 */

import type { CompetitorConfig } from "./types";
import { typeformConfig } from "./typeform";
import { tallyConfig } from "./tally";
import { googleFormsConfig } from "./google-forms";
import { jotformConfig } from "./jotform";

export const COMPETITORS: Record<string, CompetitorConfig> = {
  [typeformConfig.slug]: typeformConfig,
  [tallyConfig.slug]: tallyConfig,
  [googleFormsConfig.slug]: googleFormsConfig,
  [jotformConfig.slug]: jotformConfig,
};

/** All registered competitor slugs — used by generateStaticParams and sitemap */
export const competitorSlugs = Object.keys(COMPETITORS);

/** Look up a competitor config by slug. Returns undefined if not found. */
export function getCompetitorConfig(slug: string): CompetitorConfig | undefined {
  return COMPETITORS[slug];
}

export type { CompetitorConfig } from "./types";

