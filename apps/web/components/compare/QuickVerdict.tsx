interface QuickVerdictProps {
  verdict: string;
  competitorName: string;
}

export function QuickVerdict({ verdict, competitorName }: QuickVerdictProps) {
  return (
    <section
      aria-labelledby="quick-verdict-heading"
      className="relative w-full py-10 sm:py-14 border-t border-sumi-border"
    >
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface/90 p-6 sm:p-8 md:p-10 backdrop-blur-xl">
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#9A9D96] mb-3">
            Quick Verdict
          </p>
          <h2
            id="quick-verdict-heading"
            className="text-lg sm:text-xl font-semibold text-[#F1EFEA] leading-snug mb-3"
          >
            Riven vs {competitorName} — the short version
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#9A9D96]">{verdict}</p>
        </div>
      </div>
    </section>
  );
}
