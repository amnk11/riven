import type { CompetitorConfig } from "./types";

export const tallyConfig: CompetitorConfig = {
  slug: "tally-alternative",
  competitorName: "Tally",
  pageTitle: "Riven vs Tally — A Form Builder Comparison with Visual Control",
  metaDescription:
    "Comparing Riven and Tally across form building experience, design customization, logic, embedding, and pricing. See which approach fits your workflow.",
  canonicalPath: "/compare/tally-alternative",
  heroHeadline: "Riven vs Tally",
  heroSubcopy:
    "Tally uses a Notion-style block editor that feels instantly familiar and lightweight. Riven takes a spatial, design-forward approach—giving you a visual drag-and-drop studio, 9 distinct themes, and a developer-grade embed layer. Here is a realistic look at how they stack up.",
  quickVerdict:
    "Tally is a fantastic, fast builder with a famously generous free tier offering webhooks and calculated fields. Riven is the better choice when you need deep visual control, the ability to switch between scrolling and conversational layouts, or a robust embed API that talks to your host site.",
  categories: [
    {
      name: "Form Building",
      features: [
        {
          label: "Building experience",
          riven: "Visual drag-and-drop studio with live previewing",
          competitor: "Notion-style text block document editor",
          rivenAdvantage: "neutral",
        },
        {
          label: "Layout modes",
          riven: "Toggle between classic full-page or conversational slider",
          competitor: "Single-column document layout",
          rivenAdvantage: "advantage",
        },
        {
          label: "Field types",
          riven: "16 types including file uploads, matrices, and ratings",
          competitor: "Extensive library including payments and calculators",
          rivenAdvantage: "honest",
        },
        {
          label: "Multi-step forms",
          riven: "Step slider mode handles pagination naturally",
          competitor: "Manual page breaks inserted as blocks",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Design & Customization",
      features: [
        {
          label: "Design systems",
          riven: "9 handcrafted themes (Neo-Brutalist, Sketchbook, etc.)",
          competitor: "Minimalist defaults; basic color tweaks",
          rivenAdvantage: "advantage",
        },
        {
          label: "Custom CSS",
          riven: "Not strictly needed, but themes cover the gaps",
          competitor: "Available on the paid Pro plan",
          rivenAdvantage: "neutral",
        },
        {
          label: "Branding removal",
          riven: "Clean presentation included on the free tier",
          competitor: "Requires the paid Pro plan",
          rivenAdvantage: "advantage",
        },
      ],
    },
    {
      name: "Logic & Branching",
      features: [
        {
          label: "Conditional logic",
          riven: "Visual builder with compound AND/OR rules and 10 operators",
          competitor: "Block-level show/hide based on answers",
          rivenAdvantage: "advantage",
        },
        {
          label: "Loop protection",
          riven: "Built-in loop detection stops infinite routing",
          competitor: "Not natively documented",
          rivenAdvantage: "advantage",
        },
        {
          label: "Path simulation",
          riven: "Test routing flows in the studio before shipping",
          competitor: "Standard preview testing",
          rivenAdvantage: "advantage",
        },
        {
          label: "Calculated fields",
          riven: "Not currently available",
          competitor: "Yes, robust calculation support natively",
          rivenAdvantage: "honest",
        },
      ],
    },
    {
      name: "Embedding & Developer Tools",
      features: [
        {
          label: "Embed method",
          riven: "Auto-resizing iframe with cross-origin postMessage events",
          competitor: "Standard script, popup, and inline options",
          rivenAdvantage: "neutral",
        },
        {
          label: "Event listeners",
          riven: "Fires postMessage events (RIVEN_READY, RIVEN_SUBMIT)",
          competitor: "Basic embed callbacks",
          rivenAdvantage: "advantage",
        },
        {
          label: "Auto-resizing",
          riven: "Yes, instant height adjustment",
          competitor: "Yes, on inline embeds",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Data & Export",
      features: [
        {
          label: "Export formats",
          riven: "CSV, Excel (.xlsx), and JSON",
          competitor: "CSV and webhook delivery",
          rivenAdvantage: "advantage",
        },
        {
          label: "Webhooks",
          riven: "On the roadmap",
          competitor: "Included generously on the free plan",
          rivenAdvantage: "honest",
        },
        {
          label: "Integrations",
          riven: "Focused on clean data exports (JSON/CSV)",
          competitor: "Zapier, Make, Notion, Slack, and more",
          rivenAdvantage: "honest",
        },
      ],
    },
    {
      name: "Pricing & Access",
      features: [
        {
          label: "Free plan",
          riven: "Unlimited responses, all visual themes included",
          competitor: "Unlimited responses, webhooks included",
          rivenAdvantage: "neutral",
        },
        {
          label: "Paid tiers",
          riven: "Check rivenforms.in for current plans",
          competitor: "Pro plan unlocks custom domains and white-labeling",
          rivenAdvantage: "neutral",
        },
      ],
    },
  ],
  rivenStrengths: [
    {
      title: "Visual studio vs. text document",
      description:
        "Tally's block editor is incredibly fast if you just want to type out questions. But Riven’s drag-and-drop studio gives you actual spatial control over layout, structure, and instant visual previews.",
    },
    {
      title: "Two distinct layout modes",
      description:
        "Tally locks you into a single-column scrolling document. Riven lets you switch any form into a conversational, step-by-step slider mode instantly, completely changing the user experience.",
    },
    {
      title: "Handcrafted design themes",
      description:
        "Tally's default look is intentionally stripped back and minimalist. Riven provides 9 fully baked design systems that go beyond basic color swaps, making your forms feel like premium, native components of your site.",
    },
    {
      title: "Complex logic management",
      description:
        "While Tally handles basic show/hide block logic well, Riven's visual rule builder supports complex AND/OR conditions, 10 different operators, and built-in loop protection for advanced routing.",
    },
    {
      title: "Developer-first event bridge",
      description:
        "Riven’s iframe fires clean postMessage events directly to your host page. You don't need a heavy SDK to trigger a confetti animation or track an analytics event when a user hits submit.",
    },
  ],
  competitorStrengths: [
    {
      title: "Webhooks on the free tier",
      description:
        "Tally offers webhooks entirely for free, which is incredibly rare and makes it a favorite for automation-heavy teams. Riven does not currently support webhooks.",
    },
    {
      title: "Calculated fields",
      description:
        "If you need to generate a quote, calculate a score, or handle dynamic pricing variables, Tally supports calculated fields natively. Riven does not yet have this feature.",
    },
    {
      title: "The Notion workflow",
      description:
        "If your team practically lives inside Notion, Tally's `/` command block editor will feel like second nature. The learning curve is essentially zero.",
    },
    {
      title: "Rich integrations",
      description:
        "Tally connects effortlessly to Notion, Airtable, Zapier, and Slack. Riven is currently prioritizing embed quality and raw data exports over third-party integrations.",
    },
  ],
  pricingNote:
    "Both Riven and Tally offer exceptional value by providing unlimited responses on their free plans. The choice usually comes down to features: Riven gives you premium visual themes and clean branding on the free tier, while Tally gives you free webhooks and integrations.",
  rivenBestFor: [
    "Agencies and developers who prioritize visual design and brand matching",
    "Teams who want the flexibility of conversational step-by-step layouts",
    "Projects requiring robust conditional logic and routing validation",
    "Users embedding into Framer, React, or Webflow who need postMessage events",
  ],
  competitorBestFor: [
    "Teams looking for free webhooks and API routing",
    "Notion power users who prefer keyboard-heavy document editors",
    "Forms that require on-the-fly score or price calculations",
    "Workflows deeply tied to Zapier, Make, or Airtable",
  ],
  faqs: [
    {
      question: "Is Riven better than Tally for design?",
      answer:
        "Yes, if you want something beyond a minimalist document. Tally's simplicity is a feature for some, but Riven’s 9 distinct themes and dual layout modes offer significantly more aesthetic control.",
    },
    {
      question: "Does Tally have better integrations?",
      answer:
        "Currently, yes. Tally integrates natively with tools like Notion and Slack, and includes free webhooks. Riven focuses on high-quality iframe embedding and developer-friendly exports like JSON.",
    },
    {
      question: "Are they both really free for unlimited responses?",
      answer:
        "Yes. Both builders buck the industry trend by offering unlimited responses on their base free tiers.",
    },
    {
      question: "How does the logic compare?",
      answer:
        "Tally uses straightforward block-level show/hide logic. Riven offers a more robust visual builder that handles compound AND/OR rules and prevents broken routing loops, making it better suited for complex surveys.",
    },
  ],
  ctaHeadline: "Build a form that looks like a native app.",
};