import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
      
      <div className="relative z-10">
        <LandingNavbar />
        
        <main className="mx-auto w-full max-w-4xl px-4 sm:px-6 pt-24 sm:pt-32 pb-16 lg:px-8">
          
          <Link href="/integrations" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-12 transition-colors">
            <ArrowLeft className="size-4" />
            Back to Integrations
          </Link>

          <div className="studio-guide">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
              {integration.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {integration.heroSubcopy}
            </p>
          </div>

          <div className="space-y-12">
            {/* Setup Steps */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground border-b border-border pb-4">
                How to integrate Riven with {integration.name}
              </h2>
              <div className="divide-y">
                {integration.setupSteps.map((step, idx) => (
                  <div key={idx} className="py-5">
                    <h3 className="font-bold text-foreground mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Code Snippet */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground border-b border-border pb-4">
                Implementation Code
              </h2>
              <div className="relative rounded-lg border border-border border-t-input bg-background p-5 font-mono text-sm text-foreground shadow-md overflow-x-auto">
                <div className="flex items-center pb-3 mb-3 border-b border-border text-xs text-muted-foreground">
                  <div className="flex gap-1.5 mr-3">
                    <div className="size-2.5 rounded-full bg-[#ef4444] opacity-80" />
                    <div className="size-2.5 rounded-full bg-chart-3 opacity-80" />
                    <div className="size-2.5 rounded-full bg-[#10b981] opacity-80" />
                  </div>
                  <span>{integration.name} Snippet</span>
                </div>
                <pre className="overflow-x-auto leading-relaxed text-foreground scrollbar-thin text-xs sm:text-sm">
                  <code>{integration.codeSnippet.code}</code>
                </pre>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-16 pt-12 border-t border-border text-center">
              <h3 className="text-xl font-bold text-foreground mb-4">Ready to build your form?</h3>
              <Link
                href="/dashboard" 
                className="inline-flex h-12 px-8 rounded-xl bg-primary text-primary-foreground font-bold text-sm items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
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
