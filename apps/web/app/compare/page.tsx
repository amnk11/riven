import type { Metadata } from "next";
import Link from "next/link";
import AmbientBackground from "~/components/AmbientBackground";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { BreadcrumbSchema } from "~/components/seo-schemas";
import { COMPETITORS } from "~/lib/compare";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Compare Riven vs Alternative Form Builders",
  description: "See how Riven stacks up against legacy form builders like Typeform, Google Forms, and others. Discover why teams are switching to design-led forms.",
  alternates: {
    canonical: "/compare",
  },
};

export default function CompareHubPage() {
  const competitors = Object.values(COMPETITORS);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <BreadcrumbSchema items={[{ name: "Compare", item: `${siteUrl}/compare` }]} />
      <AmbientBackground />
      <div className="relative z-10">
        <LandingNavbar />
        <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-28 sm:pt-32 pb-16 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Compare Riven Alternatives
            </h1>
            <p className="text-base sm:text-lg text-neutral-400">
              See how Riven compares to legacy form builders. No marketing fluff—just honest feature comparisons, pricing breakdowns, and embed capabilities.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {competitors.map((competitor) => (
              <Link
                key={competitor.slug}
                href={competitor.canonicalPath}
                className="group relative flex flex-col p-6 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-sumi-surface hover:bg-[#1A1E21] hover:border-[rgba(241,239,234,0.15)] transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#F1EFEA] group-hover:text-white">
                    Riven vs {competitor.competitorName}
                  </h2>
                  <span className="text-emerald-400 text-xs font-mono font-semibold bg-emerald-400/10 px-2 py-1 rounded transition-colors group-hover:bg-emerald-400/20">
                    Compare &rarr;
                  </span>
                </div>
                <p className="text-sm text-neutral-400 leading-relaxed mb-6 flex-1">
                  {competitor.quickVerdict.substring(0, 150)}...
                </p>
                <div className="text-xs text-[#9A9D96] font-mono border-t border-[rgba(241,239,234,0.08)] pt-4">
                  Features • Pricing • Design • Logic
                </div>
              </Link>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
