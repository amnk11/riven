import React from "react";
import type { ComparisonCategory } from "~/lib/compare/types";

interface ComparisonTableProps {
  categories: ComparisonCategory[];
  competitorName: string;
}

/**
 * Renders the feature comparison table for a specific Riven vs Competitor page.
 * Inherits the same visual language as the homepage ComparisonTable component.
 * Accessible: uses <caption>, <th scope>, and sticky column headers.
 */
export function ComparisonTable({ categories, competitorName }: ComparisonTableProps) {
  return (
    <section
      id="comparison-table"
      aria-labelledby="compare-table-heading"
      className="relative w-full py-14 sm:py-20 md:py-28 border-t border-sumi-border"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="max-w-3xl space-y-3 mb-10 sm:mb-14">
          <h2
            id="compare-table-heading"
            className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#F1EFEA] leading-[1.08] sm:leading-[1.04]"
          >
            Feature by feature
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#9A9D96] max-w-xl">
            A factual look at how Riven and {competitorName} compare across the capabilities that
            matter most.
          </p>
        </div>

        {/* Table container */}
        <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse min-w-140 lg:min-w-full"
              style={{ tableLayout: "fixed" }}
            >
              <caption className="sr-only">
                Feature comparison between Riven and {competitorName}
              </caption>

              <colgroup>
                <col style={{ width: "36%" }} />
                <col style={{ width: "32%" }} />
                <col style={{ width: "32%" }} />
              </colgroup>

              {/* Table header */}
              <thead>
                <tr className="border-b border-[rgba(241,239,234,0.08)] bg-sumi-surface">
                  <th
                    scope="col"
                    className="py-5 px-5 sm:px-6 text-xs font-mono uppercase tracking-wider text-[#9A9D96] sticky left-0 bg-sumi-surface z-20"
                  >
                    Feature
                  </th>
                  {/* Riven column — highlighted */}
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 bg-[#171A1C] border-x border-[rgba(241,239,234,0.12)] z-10"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#F1EFEA] tracking-tight">
                      Riven
                    </span>
                  </th>
                  <th
                    scope="col"
                    className="py-5 px-4 sm:px-5 text-xs sm:text-sm font-medium text-[#9A9D96]"
                  >
                    {competitorName}
                  </th>
                </tr>
              </thead>

              {/* Table body */}
              <tbody className="divide-y divide-[rgba(241,239,234,0.05)]">
                {categories.map((group) => (
                  <React.Fragment key={group.name}>
                    {/* Category header row */}
                    <tr className="border-t border-b border-[rgba(241,239,234,0.08)] bg-[#111315]">
                      <td
                        colSpan={3}
                        className="py-3 px-5 sm:px-6 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#9A9D96]"
                      >
                        {group.name}
                      </td>
                    </tr>

                    {/* Feature rows */}
                    {group.features.map((row) => (
                      <tr
                        key={row.label}
                        className="group transition-colors duration-150 hover:bg-[#141719]/60"
                      >
                        {/* Feature label — sticky on mobile scroll */}
                        <th
                          scope="row"
                          className="py-4 px-5 sm:px-6 text-xs sm:text-sm font-medium text-[#F1EFEA] sticky left-0 bg-[#0D0F10] group-hover:bg-[#111315] transition-colors z-20"
                        >
                          {row.label}
                        </th>

                        {/* Riven value — highlighted column */}
                        <td className="py-4 px-4 sm:px-5 bg-[#171A1C]/90 border-x border-[rgba(241,239,234,0.12)]">
                          <span
                            className={`text-xs sm:text-sm font-semibold ${
                              row.rivenAdvantage === "honest"
                                ? "text-[#9A9D96]"
                                : "text-[#F1EFEA]"
                            }`}
                          >
                            {row.riven}
                          </span>
                        </td>

                        {/* Competitor value */}
                        <td className="py-4 px-4 sm:px-5 text-xs sm:text-sm text-[#9A9D96] font-normal">
                          {row.competitor}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="mt-4 text-[11px] font-mono text-slate-text leading-relaxed">
          Competitor information is based on publicly available documentation and may change.
          Verify current features and pricing at the competitor&apos;s website before making a
          decision.
        </p>
      </div>
    </section>
  );
}
