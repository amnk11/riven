import type { Metadata } from "next";
import { OrganizationSchema, WebSiteSchema } from "~/components/seo-schemas";
import { Landing } from "~/components/landing/Landing";
import { questions } from "~/components/landing/content";
import "./landing.css";
import mobileLandscape from "~/components/landing/inquiry-landscape-mobile.avif";

const title = "Riven — Visual form builder with conditional branching";
const description =
  "Build forms visually, choose a theme, and guide people through classic or conversational questions. Share a link or embed the form on your site.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Riven",
    type: "website",
    images: ["/og-image.png"],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

export default function Home() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Riven",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description,
      url: "https://rivenforms.in",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: questions.map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    },
  ];
  return (
    <>
      <link
        rel="preload"
        as="image"
        href={mobileLandscape.src}
        media="(max-width: 500px)"
        fetchPriority="high"
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `
        try {
          const theme = localStorage.getItem("riven:page-theme");
          document.documentElement.dataset.rivenPage = theme === "dark" || theme === "light"
            ? theme : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        } catch {}
      `,
        }}
      />
      <OrganizationSchema />
      <WebSiteSchema />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Landing />
    </>
  );
}
