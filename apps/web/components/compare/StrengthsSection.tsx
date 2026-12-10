import type { RivenStrength, CompetitorStrength } from "~/lib/compare/types";

interface RivenStrengthsProps {
  strengths: RivenStrength[];
  competitorName: string;
}

interface CompetitorStrengthsProps {
  strengths: CompetitorStrength[];
  competitorName: string;
}

/**
 * "Where Riven stands out" — Riven's genuine differentiators.
 * Uses the same card pattern as BentoGridItem.
 */
export function RivenStrengths({ strengths, competitorName }: RivenStrengthsProps) {
  return (
    <section
      aria-labelledby="riven-strengths-heading"
      className="relative w-full py-14 sm:py-20 md:py-28 border-t border-sumi-border"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl space-y-3 mb-10 sm:mb-14">
          <h2
            id="riven-strengths-heading"
            className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#F1EFEA] leading-[1.08] sm:leading-[1.04]"
          >
            Where Riven stands out
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#9A9D96] max-w-xl">
            The capabilities where Riven offers a meaningfully different experience compared to{" "}
            {competitorName}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {strengths.map((strength) => (
            <div
              key={strength.title}
              className="group relative flex flex-col space-y-3 rounded-2xl border border-sumi-border border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] p-5 sm:p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[rgba(241,239,234,0.18)] hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)]"
            >
              <h3 className="text-sm sm:text-base font-semibold tracking-tight text-[#F1EFEA]">
                {strength.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#9A9D96]">
                {strength.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * "When [Competitor] may be a better fit" — honest assessment.
 * Uses a more muted visual treatment to signal this is balanced, not promotional.
 */
export function CompetitorStrengths({ strengths, competitorName }: CompetitorStrengthsProps) {
  return (
    <section
      aria-labelledby="competitor-strengths-heading"
      className="relative w-full py-14 sm:py-20 border-t border-sumi-border"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl space-y-3 mb-10 sm:mb-12">
          <h2
            id="competitor-strengths-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.035em] text-[#F1EFEA] leading-[1.08]"
          >
            When {competitorName} may be a better fit
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#9A9D96] max-w-xl">
            We&apos;d rather give you an honest picture than oversell. Here&apos;s where{" "}
            {competitorName} has a genuine advantage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {strengths.map((strength) => (
            <div
              key={strength.title}
              className="flex flex-col space-y-2 rounded-xl border border-[rgba(241,239,234,0.06)] bg-sumi-surface p-5 sm:p-6"
            >
              <h3 className="text-sm font-semibold text-[#9A9D96]">{strength.title}</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-text">
                {strength.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
