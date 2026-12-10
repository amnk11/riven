import React from "react";

interface ComparisonRow {
  feature: string;
  riven: string;
  typeform: string;
  tally: string;
  jotform: string;
  googleForms: string;
}

interface CategoryGroup {
  category: string;
  rows: ComparisonRow[];
}

const comparisonData: CategoryGroup[] = [
  {
    category: "Form Building",
    rows: [
      {
        feature: "Building Experience",
        riven: "Visual drag-and-drop studio",
        typeform: "Step-by-step card editor",
        tally: "Notion-style text blocks",
        jotform: "Legacy drag-and-drop",
        googleForms: "Stacked question list",
      },
      {
        feature: "Layout Modes",
        riven: "Classic scroll & Step slider",
        typeform: "Single-question slider only",
        tally: "Single-column document",
        jotform: "Classic or cards",
        googleForms: "Single-column scroll",
      },
    ],
  },
  {
    category: "Design & Aesthetics",
    rows: [
      {
        feature: "Bespoke Themes",
        riven: "9 handcrafted themes (Neo-Brutalist, Sketch, Terminal, etc.)",
        typeform: "Standard color presets",
        tally: "Basic minimal",
        jotform: "Template marketplace",
        googleForms: "Color accents only",
      },
      {
        feature: "Visual Customization",
        riven: "One-click aesthetic styles",
        typeform: "Theme builder",
        tally: "Custom CSS on paid plan",
        jotform: "Advanced CSS editor",
        googleForms: "Font & banner image only",
      },
    ],
  },
  {
    category: "Logic & Routing",
    rows: [
      {
        feature: "Branching Logic",
        riven: "Visual rule builder with loop detection",
        typeform: "Logic map & branching",
        tally: "Conditional block logic",
        jotform: "Conditional logic rules",
        googleForms: "Section jumps only",
      },
    ],
  },
  {
    category: "Embedding & Integrations",
    rows: [
      {
        feature: "Embedding",
        riven: "Auto-resizing iframe + postMessage events",
        typeform: "JavaScript embed SDK",
        tally: "Embed script / popup",
        jotform: "Iframe / script embed",
        googleForms: "Fixed-size iframe",
      },
      {
        feature: "Data Export",
        riven: "CSV, Excel (.xlsx), & JSON",
        typeform: "CSV & Google Sheets",
        tally: "CSV & Webhooks",
        jotform: "Excel & CSV",
        googleForms: "Google Sheets & CSV",
      },
    ],
  },
  {
    category: "Pricing & Access",
    rows: [
      {
        feature: "Free Plan Limits",
        riven: "Generous free tier with full styling",
        typeform: "10 responses / month",
        tally: "Unlimited basic responses",
        jotform: "100 responses / month",
        googleForms: "Free with Google account",
      },
    ],
  },
];

export default function ComparisonTable() {
  return (
    <section
      id="compare"
      aria-labelledby="comparison-heading"
      className="relative w-full py-16 sm:py-24 md:py-32 border-t border-[rgba(241,239,234,0.07)]"
    >
      <div className="mx-auto max-w-6xl px-0 sm:px-2">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3 mb-12 sm:mb-16">
          <h2
            id="comparison-heading"
            className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#F1EFEA] leading-[1.08] sm:leading-[1.04]"
          >
            How Riven compares
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#9A9D96] max-w-xl">
            A straightforward look at how Riven stacks up against conventional form builders.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left border-collapse min-w-[760px] lg:min-w-full table-fixed">
              <caption className="sr-only">
                Comparison of Riven against Typeform, Tally, Jotform, and Google Forms across key
                product features
              </caption>

              {/* Column Definitions for Rigid Spacing */}
              <colgroup>
                <col className="w-[22%]" />
                <col className="w-[22%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
              </colgroup>

              {/* Table Header */}
              <thead>
                <tr className="border-b border-[rgba(241,239,234,0.08)] bg-[#131618]">
                  <th
                    scope="col"
                    className="py-5 px-5 sm:px-6 text-xs font-mono uppercase tracking-wider text-[#9A9D96] sticky left-0 bg-[#131618] z-20"
                  >
                    Feature
                  </th>
                  {/* Riven Column Header - Distinct & Continuous */}
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 bg-[#171A1C] border-x border-[rgba(241,239,234,0.12)] z-10"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-bold text-[#F1EFEA] tracking-tight">
                        Riven
                      </span>
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 text-xs sm:text-sm font-medium text-[#9A9D96]"
                  >
                    Typeform
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 text-xs sm:text-sm font-medium text-[#9A9D96]"
                  >
                    Tally
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 text-xs sm:text-sm font-medium text-[#9A9D96]"
                  >
                    Jotform
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 text-xs sm:text-sm font-medium text-[#9A9D96]"
                  >
                    Google Forms
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-[rgba(241,239,234,0.05)]">
                {comparisonData.map((group) => (
                  <React.Fragment key={group.category}>
                    {/* Category Header Row */}
                    <tr className="border-t border-b border-[rgba(241,239,234,0.08)] bg-[#111315]">
                      <td
                        colSpan={6}
                        className="py-3 px-5 sm:px-6 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#9A9D96]"
                      >
                        {group.category}
                      </td>
                    </tr>

                    {/* Feature Rows */}
                    {group.rows.map((row) => (
                      <tr
                        key={row.feature}
                        className="group transition-colors duration-150 hover:bg-[#141719]/60"
                      >
                        {/* Feature Label (Sticky on mobile scroll) */}
                        <th
                          scope="row"
                          className="py-4 px-5 sm:px-6 text-xs sm:text-sm font-medium text-[#F1EFEA] sticky left-0 bg-[#0D0F10] group-hover:bg-[#111315] transition-colors z-20 whitespace-nowrap"
                        >
                          {row.feature}
                        </th>

                        {/* Riven Column (Continuous highlight) */}
                        <td className="py-4 px-4 sm:px-5 bg-[#171A1C]/90 border-x border-[rgba(241,239,234,0.12)]">
                          <span className="text-xs sm:text-sm font-semibold text-[#F1EFEA]">
                            {row.riven}
                          </span>
                        </td>

                        {/* Competitors (Scannable, secondary neutral text) */}
                        <td className="py-4 px-4 sm:px-5 text-xs sm:text-sm text-[#9A9D96] font-normal">
                          {row.typeform}
                        </td>
                        <td className="py-4 px-4 sm:px-5 text-xs sm:text-sm text-[#9A9D96] font-normal">
                          {row.tally}
                        </td>
                        <td className="py-4 px-4 sm:px-5 text-xs sm:text-sm text-[#9A9D96] font-normal">
                          {row.jotform}
                        </td>
                        <td className="py-4 px-4 sm:px-5 text-xs sm:text-sm text-[#9A9D96] font-normal">
                          {row.googleForms}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
