import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ComparisonCTAProps {
  headline?: string;
  competitorName: string;
}

/**
 * Final CTA for comparison pages.
 * Matches the visual pattern of the homepage FinalCTA component
 * but is a server component (no motion) for performance.
 */
export function ComparisonCTA({ headline, competitorName }: ComparisonCTAProps) {
  const displayHeadline =
    headline ?? `Build your first Riven form in minutes.`;

  return (
    <section
      aria-labelledby="compare-cta-heading"
      className="relative w-full overflow-hidden py-14 sm:py-36 md:py-48 border-t border-sumi-border"
    >
      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center space-y-6 sm:space-y-8">

        <h2
          id="compare-cta-heading"
          className="text-[1.75rem] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[-0.035em] text-[#F1EFEA] leading-[1.08] sm:leading-[1.02]"
        >
          {displayHeadline}
        </h2>

        <p className="mx-auto max-w-2xl text-xs sm:text-base lg:text-xl leading-relaxed text-[#9A9D96]">
          Pick a theme, configure your logic, and embed it anywhere. No credit card required.
          See for yourself how Riven compares to {competitorName} in practice.
        </p>

        <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex h-12 sm:h-13 items-center justify-center gap-2.5 rounded-full bg-[#F1EFEA] px-9 text-xs sm:text-sm md:text-base font-bold text-[#0D0F10] transition-all hover:bg-[#FFFFFF] hover:shadow-[0_8px_32px_rgba(241,239,234,0.25)] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-[0_4px_24px_rgba(241,239,234,0.18)] min-h-12"
          >
            <span>Create a Form</span>
            <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden />
          </Link>
        </div>

        {/* 3.3 Related Comparisons Cross-Linking */}
        <div className="mt-16 sm:mt-24 pt-12 border-t border-sumi-border">
          <p className="text-sm font-semibold text-[#F1EFEA] uppercase tracking-wider mb-6">Compare Riven to other alternatives</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-[#9A9D96]">
            {competitorName !== "Typeform" && (
              <Link href="/compare/typeform-alternative" className="hover:text-white transition-colors border border-white/10 rounded-full px-4 py-2">Riven vs Typeform</Link>
            )}
            {competitorName !== "Tally" && (
              <Link href="/compare/tally-alternative" className="hover:text-white transition-colors border border-white/10 rounded-full px-4 py-2">Riven vs Tally</Link>
            )}
            {competitorName !== "Google Forms" && (
              <Link href="/compare/google-forms-alternative" className="hover:text-white transition-colors border border-white/10 rounded-full px-4 py-2">Riven vs Google Forms</Link>
            )}
            {competitorName !== "Jotform" && (
              <Link href="/compare/jotform-alternative" className="hover:text-white transition-colors border border-white/10 rounded-full px-4 py-2">Riven vs Jotform</Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
