import type { CompetitorConfig } from "~/lib/compare/types";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

interface ComparisonSchemaProps {
  config: CompetitorConfig;
}

export function ComparisonSchema({ config }: ComparisonSchemaProps) {
  const pageUrl = `${siteUrl}${config.canonicalPath}`;

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: config.pageTitle,
    description: config.metaDescription,
    url: pageUrl,
    isPartOf: {
      "@type": "WebSite",
      name: "Riven",
      url: siteUrl,
    },
    about: {
      "@type": "SoftwareApplication",
      name: "Riven",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
