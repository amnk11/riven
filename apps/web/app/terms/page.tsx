import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import AmbientBackground from "~/components/AmbientBackground";
import { BreadcrumbSchema } from "~/components/seo-schemas";
const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Terms of Service governing your access and use of the Riven form builder platform.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service | Riven",
    description: "Read the Terms of Service governing your access and use of the Riven form builder platform.",
    url: `${siteUrl}/terms`,
    siteName: "Riven",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Terms of Service | Riven",
    description: "Read the Terms of Service governing your access and use of the Riven form builder platform.",
  },
};

export default function TermsOfServicePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0D0F10] text-[#F1EFEA]">
      <AmbientBackground />

      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Terms of Service", item: `${siteUrl}/terms` }]} />

        <main className="mx-auto w-full max-w-4xl px-6 pt-28 sm:px-8 lg:px-10 lg:pt-36 pb-24">
          <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface/90 p-8 md:p-12 backdrop-blur-xl shadow-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] px-4 py-1.5 text-xs font-medium text-[#F1EFEA] backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#D83A1E]" />
              <span>Legal &amp; Terms</span>
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#F1EFEA] sm:text-4xl lg:text-5xl">
              Terms of Service
            </h1>
            <p className="mt-3 text-sm text-[#9A9D96]">
              Effective Date: August 3, 2026 • Last Updated: August 3, 2026
            </p>

            <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#9A9D96]">
              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-[#F1EFEA]">1. Agreement to Terms</h2>
                <p>
                  By accessing or using <strong>Riven</strong> (&quot;rivenforms.in&quot;), including our visual form builder, response dashboard, APIs, and associated web services (collectively, the &quot;Platform&quot;), you agree to be bound by these Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, you may not access or use the Platform.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">2. Description of Service</h2>
                <p>
                  Riven provides a modern visual form builder and data collection platform enabling users (&quot;Creators&quot;) to design, customize, host, and publish online forms to collect responses and file uploads from third-party respondents (&quot;Respondents&quot;).
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">3. User Accounts &amp; Authentication</h2>
                <p>
                  To access form builder features and dashboard management, you must register for an account via email or OAuth Single Sign-On (Google, GitHub, or Discord). You are responsible for:
                </p>
                <ul className="list-disc space-y-2 pl-5 text-neutral-400">
                  <li>Maintaining the confidentiality of your account credentials.</li>
                  <li>All activities and data processing occurring under your account.</li>
                  <li>Notifying us immediately at <span className="font-mono text-xs text-neutral-200">amankrdev28@gmail.com</span> if you suspect unauthorized account access.</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">4. Acceptable Use Policy</h2>
                <p>
                  You agree to use Riven in compliance with all applicable laws. You agree <strong>NOT</strong> to build forms or collect data that:
                </p>
                <ul className="list-disc space-y-2 pl-5 text-neutral-400">
                  <li>Attempts to harvest passwords, credit card credentials, Social Security Numbers, or prohibited sensitive personal identifiers.</li>
                  <li>Engages in phishing, scams, deceptive practices, or malware distribution.</li>
                  <li>Violates any intellectual property, privacy, or statutory rights of third parties.</li>
                  <li>Sends unsolicited bulk messaging (spam) or overburdens our infrastructure with denial-of-service traffic.</li>
                </ul>
                <p className="text-neutral-400">
                  Riven reserves the right to immediately disable any form or suspend any account found in violation of this Acceptable Use Policy without prior notice.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">5. Content Ownership &amp; Licensing</h2>
                <ul className="list-disc space-y-2 pl-5 text-neutral-400">
                  <li>
                    <strong className="text-neutral-200">Your Content:</strong> Creators retain all ownership rights to the form titles, custom field definitions, logos, and response data submitted to their forms.
                  </li>
                  <li>
                    <strong className="text-neutral-200">Platform License:</strong> Creators grant Riven a worldwide, non-exclusive, royalty-free license to host, store, process, and display form data solely to provide the services under these Terms.
                  </li>
                  <li>
                    <strong className="text-neutral-200">Riven IP:</strong> Riven retains all right, title, and interest in the Platform, visual editor, source code, design system, and logos.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">6. Service Plans &amp; Billing</h2>
                <p>
                  Riven is currently provided under available service tiers. We reserve the right to introduce premium paid subscription plans, usage limits, or enterprise features in the future. Any future billing features will require your explicit opt-in and agreement to payment terms prior to charging.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">7. Account Termination &amp; Data Erasure</h2>
                <p>
                  You may stop using Riven at any time and delete individual forms or submission records via the Riven dashboard. Riven reserves the right to terminate or suspend access to the Platform at our sole discretion for material breach of these Terms or system security threats.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">8. Disclaimer of Warranties</h2>
                <p>
                  THE PLATFORM IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT. RIVEN DOES NOT WARRANT THAT THE PLATFORM WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">9. Limitation of Liability</h2>
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, RIVEN AND ITS OPERATORS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES, OR FOR LOSS OF PROFITS, DATA, OR GOODWILL ARISING OUT OF OR IN CONNECTION WITH YOUR ACCESS OR USE OF THE PLATFORM.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">10. Contact Us</h2>
                <p>
                  If you have any questions regarding these Terms of Service, please contact us at:
                </p>
                <p className="font-mono text-xs text-neutral-300">
                  Email: amankrdev28@gmail.com
                </p>
              </section>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

