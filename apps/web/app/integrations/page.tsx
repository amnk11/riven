import type { Metadata } from "next";
import Link from "next/link";
import AmbientBackground from "~/components/AmbientBackground";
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
      <AmbientBackground />
      <div className="relative z-10">
        <LandingNavbar />
        <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-28 sm:pt-32 pb-16 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Works where you work.
            </h1>
            <p className="text-base sm:text-lg text-neutral-400">
              Embed beautifully designed forms into any tech stack without heavy SDKs. Riven uses a highly optimized, auto-resizing iframe that feels completely native to your site.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {integrationsList.map((integration) => (
              <Link
                key={integration.id}
                href={`/integrations/${integration.slug}`}
                className="group flex flex-col p-6 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618] hover:bg-[#1A1E21] hover:border-[rgba(241,239,234,0.15)] transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="size-10 rounded-lg bg-[#22272B] border border-[rgba(241,239,234,0.08)] flex items-center justify-center font-bold text-xs text-[#F1EFEA]">
                    {integration.id.substring(0, 2).toUpperCase()}
                  </div>
                  <h2 className="text-lg font-bold text-[#F1EFEA] group-hover:text-white">
                    {integration.name}
                  </h2>
                </div>
                <p className="text-sm text-neutral-400 leading-relaxed mb-6 flex-1">
                  {integration.description}
                </p>
                <div className="text-xs text-emerald-400 font-mono border-t border-[rgba(241,239,234,0.08)] pt-4 flex justify-between items-center">
                  <span>View Setup Guide</span>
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
