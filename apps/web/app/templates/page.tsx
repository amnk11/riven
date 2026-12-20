import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { BreadcrumbSchema } from "~/components/seo-schemas";
import { PublicTemplatesExplorer } from "~/components/templates/PublicTemplatesExplorer";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Form Templates & Authentic Design Systems",
  description:
    "Explore production-ready form templates styled with Riven's signature design systems: Neo-Brutalist, Sketchbook Hand-Drawn, Terminal CLI, Aerial Glass, and Enterprise Boxed.",
  alternates: {
    canonical: "/templates",
  },
  openGraph: {
    title: "Form Templates & Authentic Design Systems | Riven",
    description:
      "Explore production-ready form templates styled with Riven's signature design systems: Neo-Brutalist, Sketchbook Hand-Drawn, Terminal CLI, Aerial Glass, and Enterprise Boxed.",
    url: `${siteUrl}/templates`,
    siteName: "Riven",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Form Templates & Authentic Design Systems | Riven",
    description:
      "Explore production-ready form templates styled with Riven's signature design systems: Neo-Brutalist, Sketchbook Hand-Drawn, Terminal CLI, Aerial Glass, and Enterprise Boxed.",
  },
};

export default function TemplatesPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Templates", item: `${siteUrl}/templates` }]} />

        <main className="mx-auto w-full max-w-360 px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-24 lg:px-8">
          {/* Header */}
          <div className="studio-intro">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground">
              Pick a template. Switch themes live.
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Try a sample form, explore its layouts and choose a theme before bringing it into your workspace.
            </p>
          </div>

          {/* Interactive Studio */}
          <PublicTemplatesExplorer />

          <div className="mt-16 sm:mt-20 text-center border-t border-border pt-8 sm:pt-10">
            <p className="text-muted-foreground text-xs sm:text-sm">
              All templates are 100% customizable inside the Riven studio. Switch instantly between Step-by-Step and Classic scrolling layouts.
            </p>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
