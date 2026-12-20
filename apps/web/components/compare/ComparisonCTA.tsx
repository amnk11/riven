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
      className="relative w-full overflow-hidden py-14 sm:py-20 border-t border-border"
    >
      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center space-y-6 sm:space-y-8">

        <h2
          id="compare-cta-heading"
          className="text-[1.75rem] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[-0.035em] text-foreground leading-[1.08] sm:leading-[1.02]"
        >
          {displayHeadline}
        </h2>

        <p className="mx-auto max-w-2xl text-xs sm:text-base lg:text-xl leading-relaxed text-muted-foreground">
          Pick a theme, configure your logic, and embed it anywhere. No credit card required.
          See for yourself how Riven compares to {competitorName} in practice.
        </p>

        <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex h-12 sm:h-13 items-center justify-center gap-2.5 rounded-md bg-primary px-9 text-xs sm:text-sm md:text-base font-bold text-primary-foreground transition-all hover:bg-primary/90 shadow-sm hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm min-h-12"
          >
            <span>Create a Form</span>
            <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden />
          </Link>
        </div>

        {/* 3.3 Related Comparisons Cross-Linking */}
        <div className="mt-16 sm:mt-24 pt-12 border-t border-border">
          <p className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Compare Riven to other alternatives</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            {competitorName !== "Typeform" && (
              <Link href="/compare/typeform-alternative" className="hover:text-foreground transition-colors border border-border rounded-md px-4 py-2">Riven vs Typeform</Link>
            )}
            {competitorName !== "Tally" && (
              <Link href="/compare/tally-alternative" className="hover:text-foreground transition-colors border border-border rounded-md px-4 py-2">Riven vs Tally</Link>
            )}
            {competitorName !== "Google Forms" && (
              <Link href="/compare/google-forms-alternative" className="hover:text-foreground transition-colors border border-border rounded-md px-4 py-2">Riven vs Google Forms</Link>
            )}
            {competitorName !== "Jotform" && (
              <Link href="/compare/jotform-alternative" className="hover:text-foreground transition-colors border border-border rounded-md px-4 py-2">Riven vs Jotform</Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
