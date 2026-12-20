import type { Metadata } from "next";
import Link from "next/link";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { BreadcrumbSchema } from "~/components/seo-schemas";
import { INTEGRATIONS } from "~/lib/integrations";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Integrations & Embeds | Riven Form Builder",
  description: "Embed Riven forms directly into any website or application. Native support for Next.js, React, Webflow, Framer, and static HTML via a lightweight iframe.",
  alternates: {
    canonical: "/integrations",
  },
};

export default function IntegrationsHubPage() {
  const integrationsList = Object.values(INTEGRATIONS);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <BreadcrumbSchema items={[{ name: "Integrations", item: `${siteUrl}/integrations` }]} />
      <div className="relative z-10">
        <LandingNavbar />
        <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-28 sm:pt-32 pb-16 lg:px-8">
          <div className="studio-intro">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
              Put your form on your site.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              Choose your platform for setup instructions and the embed code you’ll need.
            </p>
          </div>

          <div className="divide-y border-y">
            {integrationsList.map((integration) => (
              <Link
                key={integration.id}
                href={`/integrations/${integration.slug}`}
                className="group grid gap-3 py-6 md:grid-cols-[1fr_2fr_auto] md:items-center md:gap-8"
              >
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold text-foreground group-hover:text-foreground">
                    {integration.name}
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {integration.description}
                </p>
                <div className="text-sm text-studio-brand font-medium flex gap-3 items-center">
                  <span>View guide</span>
                  <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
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
