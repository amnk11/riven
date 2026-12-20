import { siteUrl } from "~/lib/site-url";
import { MetadataRoute } from "next";
import { competitorSlugs } from "~/lib/compare";
import { STARTER_TEMPLATES } from "~/lib/templates";
import { INTEGRATIONS } from "~/lib/integrations";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only add lastModified when a page has a verified content update date.
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/features`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/templates`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/integrations`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/compare`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/security`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/privacy`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/terms`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const comparisonPages: MetadataRoute.Sitemap = competitorSlugs.map((slug) => ({
    url: `${siteUrl}/compare/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const templatePages: MetadataRoute.Sitemap = STARTER_TEMPLATES.map((template) => ({
    url: `${siteUrl}/templates/${template.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const integrationPages: MetadataRoute.Sitemap = Object.values(INTEGRATIONS).map((integration) => ({
    url: `${siteUrl}/integrations/${integration.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...comparisonPages, ...templatePages, ...integrationPages];
}
