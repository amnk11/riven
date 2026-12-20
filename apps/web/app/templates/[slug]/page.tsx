import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { BreadcrumbSchema } from "~/components/seo-schemas";
import { STARTER_TEMPLATES } from "~/lib/templates";
import { LiveTemplatePreviewCanvas } from "~/components/templates/LiveTemplatePreviewCanvas";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return STARTER_TEMPLATES.map((template) => ({
    slug: template.id,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = STARTER_TEMPLATES.find((t) => t.id === slug);

  if (!template) {
    return {
      title: "Template Not Found",
    };
  }

  const pageUrl = `${siteUrl}/templates/${slug}`;
  const title = `${template.name} Template | Riven`;

  return {
    title,
    description: template.description,
    alternates: {
      canonical: `/templates/${slug}`,
    },
    openGraph: {
      title,
      description: template.description,
      url: pageUrl,
      siteName: "Riven",
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: template.description,
    },
  };
}

export default async function TemplatePage({ params }: PageProps) {
  const { slug } = await params;
  const template = STARTER_TEMPLATES.find((t) => t.id === slug);

  if (!template) {
    notFound();
  }

  // Schema for Template page (SoftwareApplication / Web Template)
  const templateSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${template.name} Form Template`,
    description: template.description,
    url: `${siteUrl}/templates/${slug}`,
    image: `${siteUrl}/og-image.png`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    author: {
      "@type": "Organization",
      name: "Riven",
      url: siteUrl,
    },
  };

  const relatedTemplates = STARTER_TEMPLATES.filter(
    (t) => t.category === template.category && t.id !== template.id
  ).slice(0, 3);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(templateSchema) }}
      />
      <BreadcrumbSchema
        items={[
          { name: "Templates", item: `${siteUrl}/templates` },
          { name: template.name, item: `${siteUrl}/templates/${slug}` },
        ]}
      />
      
      <div className="relative z-10">
        <LandingNavbar />
        
        <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 pt-24 sm:pt-32 pb-16 lg:px-8">
          
          <Link href="/templates" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-8 transition-colors">
            <ArrowLeft className="size-4" />
            Back to all templates
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Left side: Information */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground mt-11 mb-4">
                  {template.name}
                </h1>
                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                  {template.description}
                </p>
              </div>

              <div className="p-6 rounded-lg border border-border bg-card space-y-4">
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Template Features</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{template.fields.length} pre-configured fields</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Uses the {template.theme.accentBadge} design system</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Estimated completion time: {template.estimatedTime}</span>
                  </li>
                </ul>

                <Link
                  href="/dashboard" 
                  className="mt-6 w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
                >
                  <span>Use this Template</span>
                  <ArrowRight className="size-4" />
                </Link>
                <p className="text-center text-xs text-muted-foreground mt-2">
                  100% free. Customize fields, colors, and logic later.
                </p>
              </div>

            </div>

            {/* Right side: Live Preview */}
            <div className="lg:col-span-7 rounded-lg overflow-hidden border border-border shadow-md bg-background">
              <div className="h-10 bg-secondary border-b border-border flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="size-2.5 rounded-full bg-[#ef4444] opacity-80" />
                  <div className="size-2.5 rounded-full bg-chart-3 opacity-80" />
                  <div className="size-2.5 rounded-full bg-[#10b981] opacity-80" />
                </div>
                <div className="text-xs font-mono text-muted-foreground mx-auto opacity-70">
                  Live Preview: {template.name}
                </div>
              </div>
              <div style={{ height: "650px", minHeight: "650px", overflowY: "auto" }} className="scrollbar-thin">
                <LiveTemplatePreviewCanvas template={template} />
              </div>
            </div>

          </div>

          {/* Related Templates */}
          {relatedTemplates.length > 0 && (
            <div className="mt-24 pt-12 border-t border-border">
              <h2 className="text-2xl font-bold text-foreground mb-8">Related {template.category} Templates</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {relatedTemplates.map((t) => (
                  <Link
                    key={t.id}
                    href={`/templates/${t.id}`}
                    className="group flex flex-col p-5 rounded-xl border border-border bg-card hover:bg-secondary hover:border-input transition-all"
                  >
                    <h3 className="font-bold text-foreground group-hover:text-foreground mb-2">{t.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{t.description}</p>
                    <div className="mt-4 pt-4 border-t border-border text-xs text-emerald-700 dark:text-emerald-400 font-mono flex items-center justify-between">
                      <span>{t.fields.length} fields</span>
                      <span>View &rarr;</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </main>
        <Footer />
      </div>
    </div>
  );
}
