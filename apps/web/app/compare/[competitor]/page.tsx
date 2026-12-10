import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AmbientBackground from "~/components/AmbientBackground";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { ComparisonHero } from "~/components/compare/ComparisonHero";
import { QuickVerdict } from "~/components/compare/QuickVerdict";
import { ComparisonTable } from "~/components/compare/ComparisonTable";
import { RivenStrengths, CompetitorStrengths } from "~/components/compare/StrengthsSection";
import { AudienceSection } from "~/components/compare/AudienceSection";
import { ComparisonFAQ } from "~/components/compare/ComparisonFAQ";
import { ComparisonCTA } from "~/components/compare/ComparisonCTA";
import { ComparisonSchema } from "~/components/compare/ComparisonSchema";
import { BreadcrumbSchema } from "~/components/seo-schemas";
import { getCompetitorConfig, competitorSlugs } from "~/lib/compare";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

interface PageProps {
  params: Promise<{ competitor: string }>;
}

/** Pre-render all known competitor slugs at build time */
export function generateStaticParams() {
  return competitorSlugs.map((slug) => ({ competitor: slug }));
}

/** Generate unique metadata per competitor */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { competitor } = await params;
  const config = getCompetitorConfig(competitor);

  if (!config) {
    return {
      title: "Comparison Not Found",
    };
  }

  const pageUrl = `${siteUrl}${config.canonicalPath}`;

  return {
    title: config.pageTitle,
    description: config.metaDescription,

    alternates: {
      canonical: config.canonicalPath,
    },

    openGraph: {
      title: config.pageTitle,
      description: config.metaDescription,
      url: pageUrl,
      siteName: "Riven",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: config.pageTitle,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: config.pageTitle,
      description: config.metaDescription,
      images: ["/og-image.png"],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function ComparisonPage({ params }: PageProps) {
  const { competitor } = await params;
  const config = getCompetitorConfig(competitor);

  if (!config) {
    notFound();
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Structured data */}
      <ComparisonSchema config={config} />
      <BreadcrumbSchema items={[
        { name: "Compare", item: `${siteUrl}/compare` },
        { name: config.pageTitle, item: `${siteUrl}${config.canonicalPath}` }
      ]} />

      <AmbientBackground />

      <div className="relative z-10">
        <LandingNavbar />

        <main
          className="mx-auto w-full max-w-360 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-20 sm:pt-28 md:pt-32 lg:pt-36 pb-28 md:pb-24"
          id="main-content"
        >
          {/* 1. Hero */}
          <ComparisonHero
            headline={config.heroHeadline}
            subcopy={config.heroSubcopy}
            competitorName={config.competitorName}
          />

          {/* 2. Quick verdict */}
          <QuickVerdict
            verdict={config.quickVerdict}
            competitorName={config.competitorName}
          />

          {/* 3. Feature comparison table */}
          <ComparisonTable
            categories={config.categories}
            competitorName={config.competitorName}
          />

          {/* 4. Where Riven stands out */}
          <RivenStrengths
            strengths={config.rivenStrengths}
            competitorName={config.competitorName}
          />

          {/* 5. Where the competitor may be a better fit */}
          <CompetitorStrengths
            strengths={config.competitorStrengths}
            competitorName={config.competitorName}
          />

          {/* 6. Audience / use-case + pricing note */}
          <AudienceSection
            rivenBestFor={config.rivenBestFor}
            competitorBestFor={config.competitorBestFor}
            competitorName={config.competitorName}
            pricingNote={config.pricingNote}
          />

          {/* 7. FAQ — client component for accordion interaction */}
          <ComparisonFAQ
            items={config.faqs}
            competitorName={config.competitorName}
          />

          {/* 8. Final CTA */}
          <ComparisonCTA
            headline={config.ctaHeadline}
            competitorName={config.competitorName}
          />
        </main>

        <Footer />
      </div>
    </div>
  );
}
