import type { Metadata } from "next";
import Link from "next/link";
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
      <div className="relative z-10">
        <LandingNavbar />
        <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-28 sm:pt-32 pb-16 lg:px-8">
          <div className="studio-intro">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
              Compare form builders.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              Explore the differences in form design, branching, embedding and pricing.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {competitors.map((competitor) => (
              <Link
                key={competitor.slug}
                href={competitor.canonicalPath}
                className="group relative flex flex-col p-6 rounded-lg border border-border bg-card hover:bg-secondary hover:border-input transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground group-hover:text-foreground">
                    Riven vs {competitor.competitorName}
                  </h2>
                  <span className="text-studio-brand text-sm shrink-0 group-hover:underline">
                    Compare &rarr;
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {competitor.quickVerdict}
                </p>

              </Link>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
