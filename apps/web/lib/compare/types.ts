/**
 * Riven Comparison Page — Shared Type Definitions
 *
 * All competitor data is typed here. The page renderer is generic;
 * adding a new competitor requires only a new data file + slug entry.
 */

export type FeatureValue =
  | "yes"
  | "no"
  | "limited"
  | "paid"
  | string; // free-form for nuanced descriptions

export interface ComparisonFeature {
  /** Short label shown in the table row */
  label: string;
  /** Riven's value for this feature */
  riven: string;
  /** Competitor's value for this feature */
  competitor: string;
  /**
   * Optional semantic hint used to colour-code the Riven cell.
   * "advantage" = Riven clearly wins, "neutral" = comparable, "honest" = competitor may be better
   */
  rivenAdvantage?: "advantage" | "neutral" | "honest";
}

export interface ComparisonCategory {
  /** Category heading shown above the group of rows */
  name: string;
  features: ComparisonFeature[];
}

export interface ComparisonFAQItem {
  question: string;
  answer: string;
}

export interface CompetitorStrength {
  title: string;
  description: string;
}

export interface RivenStrength {
  title: string;
  description: string;
}

export interface CompetitorConfig {
  /** URL slug: /compare/[slug] */
  slug: string;

  /** Competitor display name, e.g. "Typeform" */
  competitorName: string;

  /** Page <title> */
  pageTitle: string;

  /** Meta description */
  metaDescription: string;

  /** Canonical path, e.g. "/compare/typeform-alternative" */
  canonicalPath: string;

  /** H1 shown in the hero */
  heroHeadline: string;

  /** Supporting copy under the H1 */
  heroSubcopy: string;

  /**
   * 1–2 sentence "quick verdict" shown immediately after the hero.
   * Should be factual and useful, not marketing fluff.
   */
  quickVerdict: string;

  /** Structured comparison table data */
  categories: ComparisonCategory[];

  /** Where Riven genuinely stands out */
  rivenStrengths: RivenStrength[];

  /** Where the competitor may actually be a better fit — be honest */
  competitorStrengths: CompetitorStrength[];

  /**
   * Pricing note. Use plain text; do NOT hardcode unverified numbers.
   * Structure this as a configurable note so it can be updated independently.
   */
  pricingNote: string;

  /** Audience / use-case guidance */
  rivenBestFor: string[];
  competitorBestFor: string[];

  /** FAQ items specific to this comparison */
  faqs: ComparisonFAQItem[];

  /** Final CTA headline override (optional) */
  ctaHeadline?: string;
}
