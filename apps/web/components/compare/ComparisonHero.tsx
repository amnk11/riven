import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ComparisonHeroProps {
  headline: string;
  subcopy: string;
  competitorName: string;
}

export function ComparisonHero({ headline, subcopy }: ComparisonHeroProps) {
  return (
    <section className="relative w-full pt-6 sm:pt-8 pb-10 sm:pb-16">
      <div className="mx-auto max-w-4xl">

        <h1 className="text-[1.75rem] sm:text-5xl lg:text-6xl font-bold tracking-[-0.035em] text-foreground leading-[1.1] sm:leading-[1.04]">
          {headline}
        </h1>

        <p className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-lg leading-relaxed text-muted-foreground max-w-2xl">
          {subcopy}
        </p>

        {/* CTAs */}
        <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Link
            href="/signup"
            className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-primary-foreground font-bold text-sm transition-all duration-300 ease-out shadow-sm hover:bg-primary/90 hover:-translate-y-0.5 active:scale-95 cursor-pointer min-h-11.5"
          >
            <span>Try Riven</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </Link>

          <Link
            href="#comparison-table"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-border bg-card text-foreground font-medium text-sm transition-all duration-300 ease-out hover:border-input hover:bg-secondary active:scale-95 min-h-10.5"
          >
            See the comparison
          </Link>
        </div>


      </div>
    </section>
  );
}
