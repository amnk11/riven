import type { CompetitorConfig } from "./types";

export const jotformConfig: CompetitorConfig = {
  slug: "jotform-alternative",
  competitorName: "Jotform",
  pageTitle: "Riven vs Jotform — A Design-First Alternative",
  metaDescription:
    "Comparing Riven and Jotform. See why modern teams are choosing Riven for design-first data collection instead of legacy enterprise tools.",
  canonicalPath: "/compare/jotform-alternative",
  heroHeadline: "Riven vs Jotform",
  heroSubcopy:
    "Jotform is a massive enterprise workhorse with decades of legacy features. Riven is a focused, design-first studio for modern teams. If you need 10,000 PDF generators, Jotform wins. If you want forms that actually look good embedded on a modern website, try Riven.",
  quickVerdict:
    "Jotform has a sprawling feature set suited for complex offline data collection and legacy PDF workflows. Riven offers a simpler, vastly better-looking builder with unlimited free responses and modern design systems.",
  categories: [
    {
      name: "Form Building",
      features: [
        {
          label: "Interface",
          riven: "Clean, visual drag-and-drop studio",
          competitor: "Dense interface with hundreds of menus",
          rivenAdvantage: "advantage",
        },
        {
          label: "Learning curve",
          riven: "Immediate, intuitive workflow",
          competitor: "Steep, often requires training for advanced features",
          rivenAdvantage: "advantage",
        },
        {
          label: "Offline mode",
          riven: "Online only",
          competitor: "Dedicated mobile app for offline collection",
          rivenAdvantage: "honest",
        },
        {
          label: "Layouts",
          riven: "Step-by-step or classic scrolling",
          competitor: "Card forms, classic forms, and PDF converters",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Design & Customization",
      features: [
        {
          label: "Aesthetics",
          riven: "9 handcrafted, modern design systems",
          competitor: "Dated default styling needing CSS overrides",
          rivenAdvantage: "advantage",
        },
        {
          label: "Typography",
          riven: "Curated, high-quality pairings",
          competitor: "Basic web-safe font selection",
          rivenAdvantage: "advantage",
        },
        {
          label: "CSS overrides",
          riven: "Not required; themes look great out of the box",
          competitor: "Necessary to make forms look modern",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Data & Integrations",
      features: [
        {
          label: "Exports",
          riven: "Clean JSON, CSV, and Excel",
          competitor: "Extensive formats including automated PDFs",
          rivenAdvantage: "honest",
        },
        {
          label: "Enterprise integrations",
          riven: "Focused core exports",
          competitor: "Deep legacy system integrations (Salesforce, etc.)",
          rivenAdvantage: "honest",
        },
        {
          label: "Developer tools",
          riven: "Native postMessage events for modern embeds",
          competitor: "Heavy embed scripts and legacy APIs",
          rivenAdvantage: "advantage",
        },
      ],
    },
    {
      name: "Pricing",
      features: [
        {
          label: "Free responses",
          riven: "Unlimited",
          competitor: "Capped at 100 per month",
          rivenAdvantage: "advantage",
        },
        {
          label: "Free tier branding",
          riven: "Clean minimal footer",
          competitor: "Prominent Jotform banners",
          rivenAdvantage: "advantage",
        },
      ],
    },
  ],
  rivenStrengths: [
    {
      title: "Built for modern web standards",
      description:
        "Riven embeds cleanly via a lightweight iframe without injecting heavy scripts. It communicates directly with your host site using native postMessage events.",
    },
    {
      title: "Design systems out of the box",
      description:
        "Instead of forcing you to write custom CSS just to make a form look presentable, Riven provides 9 polished themes including Neo-Brutalist, Sketchbook, and Editorial Dark.",
    },
    {
      title: "Unlimited free responses",
      description:
        "Jotform caps free users at 100 submissions a month. Riven removes the cap, so you can run a campaign without suddenly hitting a paywall on a Friday night.",
    },
    {
      title: "No feature bloat",
      description:
        "We don't build PDF signature converters or HIPAA compliance modules. We just build exceptionally good online forms.",
    },
  ],
  competitorStrengths: [
    {
      title: "Offline data collection",
      description:
        "Jotform offers a robust mobile app that allows field workers to collect data entirely offline and sync later.",
    },
    {
      title: "PDF generation",
      description:
        "If you need submitted form data to automatically populate government PDF templates, Jotform’s Smart PDF Forms are industry-standard.",
    },
    {
      title: "HIPAA compliance",
      description:
        "Jotform provides dedicated HIPAA-compliant plans for healthcare organizations handling sensitive medical data.",
    },
    {
      title: "Payment gateways",
      description:
        "Jotform connects with over 30 payment gateways including PayPal, Stripe, and Square natively inside the form.",
    },
  ],
  pricingNote:
    "Jotform's pricing reflects its status as an enterprise tool, starting around $39/month when paid annually, with strict submission caps on lower tiers. Riven provides an unlimited response free tier for most users.",
  rivenBestFor: [
    "Designers and developers who care about how their forms look",
    "Startups needing unlimited responses without immediate enterprise pricing",
    "Teams tired of bloated software interfaces",
    "Agencies wanting specific visual themes for client sites",
  ],
  competitorBestFor: [
    "Healthcare providers needing strict HIPAA compliance",
    "Field operators requiring offline mobile data collection",
    "Large enterprises deeply embedded in legacy CRM ecosystems",
    "Legal and finance teams relying on automated PDF generation",
  ],
  faqs: [
    {
      question: "Is Riven as powerful as Jotform?",
      answer:
        "No, and that is intentional. Jotform has spent 15 years building features for every possible edge case—offline apps, e-signatures, PDF editors. Riven focuses purely on making excellent, beautiful web forms without the clutter.",
    },
    {
      question: "Does Riven restrict responses on the free plan like Jotform does?",
      answer:
        "No. Jotform stops collecting data after 100 free submissions a month. Riven gives you unlimited responses on the free plan.",
    },
    {
      question: "Can I collect payments on Riven?",
      answer:
        "Not right now. If your form relies entirely on accepting credit cards, Jotform is the better fit.",
    },
    {
      question: "Will Riven look better on my website?",
      answer:
        "Almost definitely. Jotform’s default styles look like enterprise software from 2012. Riven's themes are designed to match modern interfaces like Webflow, Framer, and Next.js sites out of the box.",
    },
  ],
  ctaHeadline: "Build better-looking forms without the legacy bloat.",
};
