import type { CompetitorConfig } from "./types";

export const typeformConfig: CompetitorConfig = {
  slug: "typeform-alternative",
  competitorName: "Typeform",
  pageTitle: "Riven vs Typeform — A Modern Typeform Alternative",
  metaDescription:
    "Comparing Riven and Typeform across form design, conversational layouts, logic, embedding, and pricing. See which tool fits your budget and brand.",
  canonicalPath: "/compare/typeform-alternative",
  heroHeadline: "Riven vs Typeform",
  heroSubcopy:
    "Typeform defined the conversational, one-question-at-a-time survey. Riven gives you that exact same feel—plus a classic scroll mode, 9 handcrafted design systems, and a modern embed layer—without throttling you to a 10-response monthly limit.",
  quickVerdict:
    "Typeform is highly polished with a massive integration ecosystem, but its restrictive 10-response free plan makes it expensive fast. Riven delivers premium conversational forms with unlimited free responses, deeper theme control, and developer-friendly data exports.",
  categories: [
    {
      name: "Form Building",
      features: [
        {
          label: "Building experience",
          riven: "Visual drag-and-drop studio with a live canvas",
          competitor: "Step-by-step card and logic editor",
          rivenAdvantage: "advantage",
        },
        {
          label: "Layout flexibility",
          riven: "Toggle between conversational slider or classic full-page",
          competitor: "Locked entirely to the conversational slider",
          rivenAdvantage: "advantage",
        },
        {
          label: "Field types",
          riven: "16 types (uploads, matrix, ratings, etc.)",
          competitor: "Extensive library including native payment fields",
          rivenAdvantage: "honest",
        },
        {
          label: "Live preview",
          riven: "Instant desktop and mobile rendering",
          competitor: "Dedicated preview mode",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Design & Customization",
      features: [
        {
          label: "Visual design",
          riven: "9 unique themes (Terminal, Editorial Dark, Neo-Brutalist)",
          competitor: "Color and font tweaking via a basic theme builder",
          rivenAdvantage: "advantage",
        },
        {
          label: "Theme switching",
          riven: "One-click complete style overhauls without touching CSS",
          competitor: "Manual color palette and font adjustments",
          rivenAdvantage: "advantage",
        },
        {
          label: "Branding removal",
          riven: "Clean presentation included out of the box",
          competitor: "Locked behind expensive premium tiers",
          rivenAdvantage: "advantage",
        },
      ],
    },
    {
      name: "Logic & Branching",
      features: [
        {
          label: "Conditional logic",
          riven: "Visual builder with 10 operators and AND/OR rules",
          competitor: "Logic map interface for jumps and branching",
          rivenAdvantage: "neutral",
        },
        {
          label: "Loop protection",
          riven: "Automatically detects and blocks infinite routing loops",
          competitor: "Not explicitly guarded against",
          rivenAdvantage: "advantage",
        },
        {
          label: "Flow testing",
          riven: "Simulate complex paths directly in the studio",
          competitor: "Preview mode tests one linear path at a time",
          rivenAdvantage: "advantage",
        },
      ],
    },
    {
      name: "Embedding & Developer Tools",
      features: [
        {
          label: "Embed method",
          riven: "Lightweight auto-resizing iframe with postMessage events",
          competitor: "Heavy JavaScript SDK for popups and embeds",
          rivenAdvantage: "neutral",
        },
        {
          label: "Event tracking",
          riven: "Listens via native postMessage (RIVEN_SUBMIT, etc.)",
          competitor: "Tracked via Typeform JS SDK callbacks",
          rivenAdvantage: "neutral",
        },
        {
          label: "Platform support",
          riven: "Works natively in Framer, React, Webflow, and vanilla HTML",
          competitor: "Supported across most platforms via scripts",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Data & Export",
      features: [
        {
          label: "Export formats",
          riven: "JSON, CSV, and Excel (.xlsx)",
          competitor: "CSV exports and Google Sheets sync",
          rivenAdvantage: "advantage",
        },
        {
          label: "Native integrations",
          riven: "Focused on clean exports for now",
          competitor: "Massive ecosystem: Salesforce, HubSpot, Slack, etc.",
          rivenAdvantage: "honest",
        },
        {
          label: "Webhooks",
          riven: "Coming soon",
          competitor: "Available on paid plans",
          rivenAdvantage: "honest",
        },
      ],
    },
    {
      name: "Pricing & Access",
      features: [
        {
          label: "Free tier response limit",
          riven: "Unlimited responses",
          competitor: "Hard cap at 10 responses per month",
          rivenAdvantage: "advantage",
        },
        {
          label: "Free tier features",
          riven: "Full access to all themes and core styling",
          competitor: "Heavily restricted with prominent branding",
          rivenAdvantage: "advantage",
        },
      ],
    },
  ],
  rivenStrengths: [
    {
      title: "No strict layout lock-in",
      description:
        "Typeform forces every survey into a one-question-at-a-time flow. Riven allows you to toggle a form into a classic scrolling layout if the conversational approach doesn't fit your specific use case.",
    },
    {
      title: "A free tier you can actually use",
      description:
        "Typeform's 10-response monthly limit makes it unusable for live production without paying. Riven offers unlimited responses on its free plan so you can launch and scale without hitting a hard paywall.",
    },
    {
      title: "Bespoke design, not just color swaps",
      description:
        "Instead of just changing a button color and a font family, Riven gives you 9 radically different design systems out of the box, allowing your form to perfectly match your site's aesthetic.",
    },
    {
      title: "No heavy SDK required",
      description:
        "Riven embeds cleanly via a smart iframe that communicates with your host page through native postMessage events. It is lightweight, secure, and doesn't require loading external JavaScript SDKs.",
    },
    {
      title: "Direct JSON exports",
      description:
        "For developers, exporting raw form data directly to JSON is infinitely cleaner than downloading a CSV or routing through a spreadsheet.",
    },
  ],
  competitorStrengths: [
    {
      title: "An unbeatable integration ecosystem",
      description:
        "Typeform has been around for over a decade. If your marketing stack relies on native hooks into Salesforce, Mailchimp, or HubSpot, Typeform is ready to go.",
    },
    {
      title: "Built-in payment collection",
      description:
        "Typeform integrates directly with Stripe so you can collect payments inside the form flow. Riven does not currently support payment fields.",
    },
    {
      title: "Deep analytics",
      description:
        "Typeform offers granular analytics, tracking drop-off rates question by question so you know exactly where users abandon the form.",
    },
    {
      title: "Familiarity and trust",
      description:
        "Typeform is a household name in marketing. Users instantly recognize the UI, and there is a massive template library to build from.",
    },
  ],
  pricingNote:
    "Typeform's free plan is notoriously strict, capping out at just 10 responses a month before gating access. Paid tiers scale up quickly based on volume. Riven removes the friction by offering unlimited responses and full theme access on its free tier.",
  rivenBestFor: [
    "Startups and builders who need unlimited form responses without a hefty monthly bill",
    "Design-conscious teams wanting themes that step away from the generic SaaS look",
    "Users who want to A/B test conversational flows against traditional scrolling layouts",
    "Developers who need seamless JSON exports and lightweight iframe embeds",
  ],
  competitorBestFor: [
    "Enterprise teams who need native syncs to CRMs like Salesforce",
    "E-commerce flows requiring native Stripe checkout integrations",
    "Marketers who rely on granular, per-question drop-off analytics",
    "Teams with high budgets who prefer an established legacy platform",
  ],
  faqs: [
    {
      question: "Can Riven do the one-question-at-a-time thing like Typeform?",
      answer:
        "Yes. Riven features a step-by-step slider mode that perfectly replicates the conversational feel of Typeform. The bonus is that you can always switch it back to a normal scrolling form if you change your mind.",
    },
    {
      question: "How restrictive is Typeform's free plan compared to Riven?",
      answer:
        "Typeform limits free users to roughly 10 responses a month, rendering it useless for live campaigns. Riven offers unlimited responses on its free plan.",
    },
    {
      question: "Does Riven have Stripe integrations?",
      answer:
        "Not currently. If you need to collect payments directly inside your form, Typeform is the better choice for now.",
    },
    {
      question: "Is Riven's conditional logic as good?",
      answer:
        "Yes. Riven’s logic builder is highly visual and supports 10 operators, compound AND/OR conditions, and loop protection, making it just as capable for complex routing as Typeform's logic map.",
    },
    {
      question: "Can I migrate from Typeform to Riven automatically?",
      answer:
        "There is no one-click import tool right now, but Riven’s drag-and-drop studio is incredibly fast. Most standard surveys can be rebuilt in Riven in under ten minutes.",
    },
  ],
  ctaHeadline: "Build conversational forms without the 10-response paywall.",
};