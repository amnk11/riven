import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { CheckCircle2 } from "lucide-react";
import { BreadcrumbSchema } from "~/components/seo-schemas";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Features",
  description: "A complete look at Riven's form builder capabilities, design systems, logic engine, and developer tools.",
  alternates: {
    canonical: "/features",
  },
  openGraph: {
    title: "Features | Riven",
    description: "A complete look at Riven's form builder capabilities, design systems, logic engine, and developer tools.",
    url: `${siteUrl}/features`,
    siteName: "Riven",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Features | Riven",
    description: "A complete look at Riven's form builder capabilities, design systems, logic engine, and developer tools.",
  },
};

export default function FeaturesPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Features", item: `${siteUrl}/features` }]} />
        
        <main className="mx-auto w-full max-w-5xl px-6 pt-32 pb-24 lg:px-8">
          <div className="studio-intro">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              From a blank page to a published form.
            </h1>
            <p className="text-lg text-muted-foreground">
              Arrange fields, map the paths between questions, and choose how your form looks and feels.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-14 md:grid-cols-2">
            <FeatureSection 
              title="Design & Layout"
              description="Make your form match your brand without writing custom CSS overrides."
              features={[
                "9 distinct visual themes (Neo-Brutalist, Editorial Dark, Terminal, etc.)",
                "Toggle between step-by-step and classic scrolling layouts",
                "High-contrast inputs for accessibility",
                "Custom brand colors and typography",
                "Mobile-first responsive design",
              ]}
            />
            
            <FeatureSection 
              title="Logic & Routing"
              description="Control exactly what respondents see based on their answers."
              features={[
                "Visual logic builder with AND/OR conditions",
                "10 different comparison operators",
                "Jump to specific fields or custom success screens",
                "Automatic loop detection and prevention",
                "Test specific logic paths directly in the studio",
              ]}
            />

            <FeatureSection 
              title="Data & Export"
              description="Your data remains accessible and easy to move."
              features={[
                "Real-time response dashboard",
                "Direct JSON exports for developers",
                "Standard CSV and Excel (.xlsx) downloads",
                "Secure file attachment handling",
                "Submission timestamps and analytics",
              ]}
            />

            <FeatureSection 
              title="Developer Experience"
              description="Embed forms cleanly without heavy third-party scripts."
              features={[
                "Lightweight, auto-resizing iframe embeds",
                "No heavy JavaScript SDK required",
                "Native postMessage events (RIVEN_SUBMIT) for tracking",
                "Secure HTTPS transmission",
                "Compatible with React, Next.js, Webflow, and Framer",
              ]}
            />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

function FeatureSection({ title, description, features }: { title: string, description: string, features: string[] }) {
  return (
    <div className="space-y-5 py-8 border-t border-border">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ul className="space-y-4">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-3 text-sm text-muted-foreground">
            <CheckCircle2 className="size-5 text-studio-brand shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
