interface AudienceSectionProps {
  rivenBestFor: string[];
  competitorBestFor: string[];
  competitorName: string;
  pricingNote: string;
}

/**
 * Use-case / audience section + pricing note.
 * Two-column layout on desktop, stacked on mobile.
 */
export function AudienceSection({
  rivenBestFor,
  competitorBestFor,
  competitorName,
  pricingNote,
}: AudienceSectionProps) {
  return (
    <section
      aria-labelledby="audience-heading"
      className="relative w-full py-14 sm:py-20 md:py-28 border-t border-border"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl space-y-3 mb-10 sm:mb-14">
          <h2
            id="audience-heading"
            className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-foreground leading-[1.08] sm:leading-[1.04]"
          >
            Who should use which tool
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-xl">
            The right tool depends on your use case. Here&apos;s a direct breakdown.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {/* Riven column */}
            <div className="rounded-lg border border-border bg-secondary p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-5">
                <span className="size-2 rounded-full bg-studio-brand" aria-hidden />
                <h3 className="text-sm font-bold text-foreground tracking-tight">
                  Choose Riven if you…
                </h3>
              </div>
              <ul className="space-y-3" role="list">
                {rivenBestFor.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      className="mt-1 size-1.5 shrink-0 rounded-full bg-studio-brand"
                      aria-hidden
                    />
                    <span className="text-xs sm:text-sm leading-relaxed text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Competitor column */}
            <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-5">
                <span className="size-2 rounded-full bg-slate-text" aria-hidden />
                <h3 className="text-sm font-bold text-muted-foreground tracking-tight">
                  Choose {competitorName} if you…
                </h3>
              </div>
              <ul className="space-y-3" role="list">
                {competitorBestFor.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      className="mt-1 size-1.5 shrink-0 rounded-full text-muted-foreground"
                      aria-hidden
                    />
                    <span className="text-xs sm:text-sm leading-relaxed text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        {/* Pricing note */}
        <div className="mt-6 sm:mt-8 rounded-xl border border-border bg-card p-5 sm:p-6">
          <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">
            Pricing note
          </p>
          <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">{pricingNote}</p>
        </div>
      </div>
    </section>
  );
}
