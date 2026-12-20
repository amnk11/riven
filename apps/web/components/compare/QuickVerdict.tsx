interface QuickVerdictProps {
  verdict: string;
  competitorName: string;
}

export function QuickVerdict({ verdict, competitorName }: QuickVerdictProps) {
  return (
    <section
      aria-labelledby="quick-verdict-heading"
      className="relative w-full py-10 sm:py-14 border-t border-border"
    >
      <div className="mx-auto max-w-4xl">
        <div className="rounded-lg border border-border bg-card/90 p-6 sm:p-8 md:p-10 backdrop-blur-xl">
          <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">
            Quick Verdict
          </p>
          <h2
            id="quick-verdict-heading"
            className="text-lg sm:text-xl font-semibold text-foreground leading-snug mb-3"
          >
            Riven vs {competitorName} — the short version
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">{verdict}</p>
        </div>
      </div>
    </section>
  );
}
