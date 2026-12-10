import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import AmbientBackground from "~/components/AmbientBackground";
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
      <AmbientBackground />
      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Features", item: `${siteUrl}/features` }]} />
        
        <main className="mx-auto w-full max-w-5xl px-6 pt-32 pb-24 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Everything you need to build better forms.
            </h1>
            <p className="text-lg text-neutral-400">
              No bloated enterprise features. Just a fast, reliable tool for creating forms that look exactly how you want them to.
            </p>
          </div>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-12">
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
    <div className="space-y-6 p-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <p className="text-sm text-neutral-400">{description}</p>
      </div>
      <ul className="space-y-4">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-3 text-sm text-neutral-300">
            <CheckCircle2 className="size-5 text-emerald-500 shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
