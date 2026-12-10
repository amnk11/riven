import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import AmbientBackground from "~/components/AmbientBackground";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { BreadcrumbSchema } from "~/components/seo-schemas";
import { INTEGRATIONS } from "~/lib/integrations";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

interface PageProps {
  params: Promise<{ framework: string }>;
}

export function generateStaticParams() {
  return Object.values(INTEGRATIONS).map((integration) => ({
    framework: integration.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { framework } = await params;
  const integration = Object.values(INTEGRATIONS).find((i) => i.slug === framework);

  if (!integration) {
    return { title: "Integration Not Found" };
  }

  const pageUrl = `${siteUrl}/integrations/${framework}`;

  return {
    title: integration.title,
    description: integration.description,
    alternates: {
      canonical: `/integrations/${framework}`,
    },
    openGraph: {
      title: integration.title,
      description: integration.description,
      url: pageUrl,
      siteName: "Riven",
      locale: "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: integration.title,
      description: integration.description,
    },
  };
}

export default async function IntegrationPage({ params }: PageProps) {
  const { framework } = await params;
  const integration = Object.values(INTEGRATIONS).find((i) => i.slug === framework);

  if (!integration) {
    notFound();
  }

  // TechArticle Schema for the integration tutorial
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: integration.heroHeadline,
    description: integration.description,
    author: {
      "@type": "Organization",
      name: "Riven",
      url: siteUrl
    },
    publisher: {
      "@type": "Organization",
      name: "Riven",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/riven-logo.webp`
      }
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <BreadcrumbSchema
        items={[
          { name: "Integrations", item: `${siteUrl}/integrations` },
          { name: integration.name, item: `${siteUrl}/integrations/${framework}` },
        ]}
      />
      
      <AmbientBackground />
      <div className="relative z-10">
        <LandingNavbar />
        
        <main className="mx-auto w-full max-w-4xl px-4 sm:px-6 pt-24 sm:pt-32 pb-16 lg:px-8">
          
          <Link href="/integrations" className="inline-flex items-center gap-2 text-[#9A9D96] hover:text-[#F1EFEA] text-sm mb-12 transition-colors">
            <ArrowLeft className="size-4" />
            Back to Integrations
          </Link>

          <div className="space-y-6 text-center max-w-2xl mx-auto mb-16">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-12">
              {integration.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-neutral-400 leading-relaxed">
              {integration.heroSubcopy}
            </p>
          </div>

          <div className="space-y-12">
            {/* Setup Steps */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white border-b border-[rgba(241,239,234,0.08)] pb-4">
                How to integrate Riven with {integration.name}
              </h2>
              <div className="grid gap-6">
                {integration.setupSteps.map((step, idx) => (
                  <div key={idx} className="p-6 rounded-xl border border-[rgba(241,239,234,0.08)] bg-sumi-surface">
                    <h3 className="font-bold text-[#F1EFEA] mb-2">{step.title}</h3>
                    <p className="text-sm text-neutral-400 leading-relaxed">{step.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Code Snippet */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white border-b border-[rgba(241,239,234,0.08)] pb-4">
                Implementation Code
              </h2>
              <div className="relative rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#0D0F10] p-5 font-mono text-sm text-[#F1EFEA] shadow-2xl overflow-x-auto">
                <div className="flex items-center pb-3 mb-3 border-b border-[rgba(241,239,234,0.08)] text-xs text-slate-text">
                  <div className="flex gap-1.5 mr-3">
                    <div className="size-2.5 rounded-full bg-[#ef4444] opacity-80" />
                    <div className="size-2.5 rounded-full bg-chart-3 opacity-80" />
                    <div className="size-2.5 rounded-full bg-[#10b981] opacity-80" />
                  </div>
                  <span>{integration.name} Snippet</span>
                </div>
                <pre className="overflow-x-auto leading-relaxed text-[#F1EFEA] scrollbar-thin text-xs sm:text-sm">
                  <code>{integration.codeSnippet.code}</code>
                </pre>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-16 pt-12 border-t border-sumi-border text-center">
              <h3 className="text-xl font-bold text-white mb-4">Ready to build your form?</h3>
              <Link
                href="/dashboard" 
                className="inline-flex h-12 px-8 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-sm items-center justify-center gap-2 hover:bg-white transition-colors"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

        </main>
        <Footer />
      </div>
    </div>
  );
}
