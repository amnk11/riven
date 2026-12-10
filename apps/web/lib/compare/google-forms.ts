import type { CompetitorConfig } from "./types";

export const googleFormsConfig: CompetitorConfig = {
  slug: "google-forms-alternative",
  competitorName: "Google Forms",
  pageTitle: "Riven vs Google Forms — A Google Forms Alternative with Actual Design Control",
  metaDescription:
    "Comparing Riven and Google Forms across design customization, conditional logic, embedding, export formats, and use cases. Find out when to use each tool.",
  canonicalPath: "/compare/google-forms-alternative",
  heroHeadline: "Riven vs Google Forms",
  heroSubcopy:
    "Google Forms is fast, free, and lives right where your team already works. But if you need more than a basic list of questions—think visual themes, complex branching logic, or a developer-grade embed layer—Riven steps in. Here is an honest look at both.",
  quickVerdict:
    "Stick with Google Forms for quick internal polls or if your team relies heavily on Google Sheets. Choose Riven when your form needs to match your brand seamlessly, handle advanced routing, or embed into your site with total developer control.",
  categories: [
    {
      name: "Form Building",
      features: [
        {
          label: "Building experience",
          riven: "Visual drag-and-drop studio with a live preview",
          competitor: "Standard stacked question list editor",
          rivenAdvantage: "advantage",
        },
        {
          label: "Layout modes",
          riven: "Classic full-page scroll + conversational step slider",
          competitor: "Single-column scroll only",
          rivenAdvantage: "advantage",
        },
        {
          label: "Field types",
          riven: "16 types including file uploads, ratings, and matrices",
          competitor: "Standard library (short answer, multiple choice, file upload, etc.)",
          rivenAdvantage: "neutral",
        },
        {
          label: "Collaboration",
          riven: "Currently single-user",
          competitor: "Real-time multiplayer editing via Google Workspace",
          rivenAdvantage: "honest",
        },
      ],
    },
    {
      name: "Design & Customization",
      features: [
        {
          label: "Visual themes",
          riven: "9 handcrafted design systems (Terminal, Sketchbook, Neo-Brutalist, etc.)",
          competitor: "Basic color accent and header image only",
          rivenAdvantage: "advantage",
        },
        {
          label: "Typography control",
          riven: "Full typography customization per theme",
          competitor: "No typography options",
          rivenAdvantage: "advantage",
        },
        {
          label: "Branding removal",
          riven: "Clean interface with zero Riven branding on forms",
          competitor: "Permanent Google branding that cannot be removed",
          rivenAdvantage: "advantage",
        },
        {
          label: "Custom CSS",
          riven: "Not necessary; themes handle the heavy lifting",
          competitor: "Not available",
          rivenAdvantage: "advantage",
        },
      ],
    },
    {
      name: "Logic & Branching",
      features: [
        {
          label: "Conditional logic",
          riven: "Visual builder with 10 operators and AND/OR compound rules",
          competitor: "Basic section jumps tied to multiple-choice answers",
          rivenAdvantage: "advantage",
        },
        {
          label: "Field-level conditions",
          riven: "Show/hide specific fields based on prior answers",
          competitor: "Section jumps only; no field-level control",
          rivenAdvantage: "advantage",
        },
        {
          label: "Loop protection",
          riven: "Built-in detection to prevent infinite routing cycles",
          competitor: "N/A (logic is too basic for loops)",
          rivenAdvantage: "advantage",
        },
        {
          label: "Path simulation",
          riven: "Test complex branching flows directly in the studio",
          competitor: "Standard linear preview mode",
          rivenAdvantage: "advantage",
        },
      ],
    },
    {
      name: "Embedding & Developer Tools",
      features: [
        {
          label: "Embed method",
          riven: "Auto-resizing iframe with a postMessage event bridge",
          competitor: "Fixed-size iframe",
          rivenAdvantage: "advantage",
        },
        {
          label: "Event listeners",
          riven: "Fires postMessage events (RIVEN_READY, RIVEN_SUBMIT, etc.)",
          competitor: "No events fired by the Google iframe",
          rivenAdvantage: "advantage",
        },
        {
          label: "Auto-height resizing",
          riven: "Yes, adapts instantly to content",
          competitor: "No, requires manual height hardcoding",
          rivenAdvantage: "advantage",
        },
        {
          label: "API access",
          riven: "Embed API built-in via postMessage",
          competitor: "Google Forms API (for Workspace users)",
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
          competitor: "CSV download and live Google Sheets sync",
          rivenAdvantage: "neutral",
        },
        {
          label: "Live sync",
          riven: "Real-time internal dashboard updates",
          competitor: "Instant live sync directly into Google Sheets",
          rivenAdvantage: "honest",
        },
        {
          label: "Native integrations",
          riven: "Focused on embed quality and direct exports currently",
          competitor: "Deep ties to Google Drive, Docs, and Calendar",
          rivenAdvantage: "honest",
        },
        {
          label: "Webhooks",
          riven: "Coming soon",
          competitor: "Requires Zapier or Google Apps Script workarounds",
          rivenAdvantage: "neutral",
        },
      ],
    },
    {
      name: "Pricing & Access",
      features: [
        {
          label: "Free tier",
          riven: "Includes full styling, themes, and core logic",
          competitor: "100% free with a Google account",
          rivenAdvantage: "neutral",
        },
        {
          label: "Response limits",
          riven: "Unlimited",
          competitor: "Unlimited",
          rivenAdvantage: "neutral",
        },
        {
          label: "File storage",
          riven: "Managed seamlessly via CDN",
          competitor: "Eats into your personal Google Drive quota",
          rivenAdvantage: "neutral",
        },
      ],
    },
  ],
  rivenStrengths: [
    {
      title: "Actual design control",
      description:
        "Google Forms lets you change a color accent and upload a header image. Riven gives you 9 distinct design systems, typography control, and dual layout modes with zero permanent branding. If your form needs to feel native to your app or website, Riven is the clear winner.",
    },
    {
      title: "Conversational layouts out of the box",
      description:
        "Instead of forcing users through a massive wall of questions, Riven lets you toggle any form into a step-by-step slider mode, which noticeably boosts completion rates for longer surveys.",
    },
    {
      title: "Logic that actually scales",
      description:
        "Google Forms limits you to basic section jumps based on multiple-choice answers. Riven's visual logic builder handles field-level show/hide toggles, 10 comparison operators, and compound AND/OR rules, complete with loop protection.",
    },
    {
      title: "An embed layer built for developers",
      description:
        "Embedding a Google Form means dealing with a rigid, fixed-size iframe. Riven’s iframe auto-resizes dynamically and fires cross-origin postMessage events, letting your host site react whenever a user interacts or submits.",
    },
    {
      title: "JSON exports",
      description:
        "Riven exports responses directly to JSON (alongside CSV and Excel). If you are a developer piping form data straight into a custom backend or script, JSON beats dealing with a spreadsheet intermediary every time.",
    },
  ],
  competitorStrengths: [
    {
      title: "Frictionless Google Sheets sync",
      description:
        "Responses flow instantly into a live Google Sheet. If your team's entire operations hub is built on Sheets, this native sync is incredibly hard to walk away from.",
    },
    {
      title: "Unbeatable price point",
      description:
        "Google Forms is entirely free, forever, with zero response limits. If budget is your only deciding factor, Google takes it.",
    },
    {
      title: "Multiplayer editing",
      description:
        "Multiple people can jump into a Google Form and edit questions at the same time, exactly like a Google Doc. Riven currently restricts editing to one person at a time.",
    },
    {
      title: "Deep Workspace integration",
      description:
        "It ties perfectly into Google Drive, Classroom, and Calendar. For schools or fully integrated enterprise teams, that native ecosystem is a massive advantage.",
    },
  ],
  pricingNote:
    "Google Forms is 100% free with any Google account. Riven also offers unlimited responses on its free plan, complete with access to all visual themes. Check rivenforms.in for current Riven pro plans if you need advanced features.",
  rivenBestFor: [
    "Agencies and designers needing forms that perfectly match a brand identity",
    "Developers embedding forms into React, Webflow, or Framer sites",
    "Teams who want a conversational, step-by-step user experience",
    "Projects that require complex, field-level conditional branching",
    "Developers who need direct JSON data exports",
  ],
  competitorBestFor: [
    "Quick internal team polls or simple data collection",
    "Workflows built entirely around live Google Sheets",
    "Schools or teams deeply embedded in Google Workspace",
    "Forms that require multiple teammates to edit simultaneously",
  ],
  faqs: [
    {
      question: "Why should I use Riven over Google Forms?",
      answer:
        "Google Forms is great for internal utility. Riven is for when the form faces your actual customers. It offers real design systems, removes permanent branding, features an auto-resizing developer embed, and handles far more complex logic routing.",
    },
    {
      question: "Is Riven free like Google Forms?",
      answer:
        "Yes, both offer unlimited responses on their free tiers. Riven's free plan uniquely includes full access to its visual themes and layout modes without aggressive branding.",
    },
    {
      question: "Does Riven sync instantly to Google Sheets?",
      answer:
        "Not natively yet. Google's live Sheets sync is one of its best features. Riven currently lets you export data as CSV, Excel, or JSON, with native integrations on the roadmap.",
    },
    {
      question: "How does Riven's logic compare?",
      answer:
        "It is far more advanced. Google Forms only allows section jumps based on multiple-choice picks. Riven lets you show or hide specific fields based on complex AND/OR conditions and variable comparisons.",
    },
    {
      question: "Will a Riven form look better on my website?",
      answer:
        "Significantly better. Google Forms always looks like a Google Form, complete with their branding and a fixed iframe. Riven offers 9 bespoke themes, auto-resizes to fit your layout, and carries no visible branding by default.",
    },
  ],
  ctaHeadline: "Build a form that actually matches your brand.",
};