import dynamic from "next/dynamic";
import { Hero } from "~/components/hero";
import LandingNavbar from "~/components/navbar";
import AmbientBackground from "~/components/AmbientBackground";
import Footer from "~/components/footer";
import { SessionToast } from "~/components/SessionToast";
import { SoftwareApplicationSchema, OrganizationSchema, FAQSchema, WebSiteSchema } from "~/components/seo-schemas";

// Code-split below-the-fold showcases for faster initial render & smaller main bundle
const MasterFormCanvas = dynamic(() =>
  import("~/components/theme-showcase").then((mod) => mod.MasterFormCanvas),
);
const LightSurfaceInterlude = dynamic(() =>
  import("~/components/light-surface-interlude").then((mod) => mod.LightSurfaceInterlude),
);
const LogicFlowShowcase = dynamic(() =>
  import("~/components/logic-flow-showcase").then((mod) => mod.LogicFlowShowcase),
);
const EmbedShowcase = dynamic(() =>
  import("~/components/embed-showcase").then((mod) => mod.EmbedShowcase),
);
const ComparisonTable = dynamic(() => import("~/components/comparison-table"));
const FAQ = dynamic(() => import("~/components/faq"));
const FinalCTA = dynamic(() => import("~/components/final-cta"));

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <SoftwareApplicationSchema />
      <OrganizationSchema />
      <WebSiteSchema />
      <FAQSchema />

      <AmbientBackground />
      <SessionToast />

      <div className="relative z-10">
        <LandingNavbar />

        <main className="mx-auto w-full max-w-360 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-20 sm:pt-28 md:pt-32 lg:pt-36 pb-28 md:pb-24">
          {/* 01. Hero with Asymmetric Live Form Sandbox */}
          <Hero />


          {/* 03. Master Form Canvas: Curated Visual Themes + Dual Presentation Modes */}
          <MasterFormCanvas />

          {/* 04. Light-Mode Surface Interlude: Proof of warm editorial and light aesthetics */}
          <LightSurfaceInterlude />

          {/* 05. Visual Logic & Branching Engine: Interactive Node Flow Canvas */}
          <LogicFlowShowcase />

          {/* 06. Embed Hub & Developer Showcase: Iframe & postMessage Event Bridge */}
          <EmbedShowcase />

          {/* 07. Form Builder Comparison Table */}
          <ComparisonTable />

          {/* 08. Objection Handling & Technical FAQ */}
          <FAQ />

          {/* 09. Final Conversion Call to Action */}
          <FinalCTA />
        </main>

        <Footer />
      </div>
    </div>
  );
}
