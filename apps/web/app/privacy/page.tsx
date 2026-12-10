import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import AmbientBackground from "~/components/AmbientBackground";
import { BreadcrumbSchema } from "~/components/seo-schemas";
const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how Riven collects, uses, and protects your personal data and form submissions.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | Riven",
    description: "Learn how Riven collects, uses, and protects your personal data and form submissions.",
    url: `${siteUrl}/privacy`,
    siteName: "Riven",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy | Riven",
    description: "Learn how Riven collects, uses, and protects your personal data and form submissions.",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0D0F10] text-[#F1EFEA]">
      <AmbientBackground />

      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Privacy Policy", item: `${siteUrl}/privacy` }]} />

        <main className="mx-auto w-full max-w-4xl px-6 pt-28 sm:px-8 lg:px-10 lg:pt-36 pb-24">
          <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface/90 p-8 md:p-12 backdrop-blur-xl shadow-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] px-4 py-1.5 text-xs font-medium text-[#F1EFEA] backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#D83A1E]" />
              <span>Legal &amp; Compliance</span>
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#F1EFEA] sm:text-4xl lg:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm text-[#9A9D96]">
              Effective Date: August 3, 2026 • Last Updated: September 12, 2026
            </p>

            <div className="mt-10 space-y-8 text-sm leading-relaxed text-[#9A9D96]">
              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-[#F1EFEA]">1. Introduction</h2>
                <p>
                  Welcome to <strong>Riven</strong> (&quot;rivenforms.in&quot;). We value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, store, and share information when you use our visual form builder, data collection platform, and related services.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">2. Information We Collect</h2>
                <p>We collect the following information to provide and improve our services:</p>
                <ul className="list-disc space-y-2 pl-5 text-neutral-400">
                  <li>
                    <strong className="text-neutral-200">Account Information:</strong> Name, email address, profile image, and OAuth credentials when registering.
                  </li>
                  <li>
                    <strong className="text-neutral-200">Form Data &amp; Responses:</strong> Form structures (titles, fields, logic) and the responses submitted by your users.
                  </li>
                  <li>
                    <strong className="text-neutral-200">AI Usage &amp; Generation Data:</strong> Prompts and form contexts sent to AI models when using AI features, alongside usage limits and token metrics.
                  </li>
                  <li>
                    <strong className="text-neutral-200">Integration Data:</strong> Encrypted third-party OAuth tokens (e.g., Google Sheets), connected account IDs, and mapping configurations. We do not read or store your external data beyond what is needed to sync form responses.
                  </li>
                  <li>
                    <strong className="text-neutral-200">Technical &amp; Analytics Data:</strong> IP addresses, browser types, session tokens, and platform analytics.
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">3. How We Use Information</h2>
                <p>We process your information to:</p>
                <ul className="list-disc space-y-2 pl-5 text-neutral-400">
                  <li>Provide, maintain, and optimize the Riven form builder platform.</li>
                  <li>Authenticate user accounts securely via Better Auth.</li>
                  <li>Deliver transactional system emails and notifications via Resend.</li>
                  <li>Monitor platform stability, Core Web Vitals, and security health.</li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-white">4. Subprocessors &amp; Service Providers</h2>
                <p>We partner with trusted third-party infrastructure providers:</p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs text-neutral-400 border border-white/10 rounded-lg overflow-hidden">
                    <thead className="bg-white/5 text-neutral-200 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="px-4 py-3 border-b border-white/10">Provider</th>
                        <th className="px-4 py-3 border-b border-white/10">Purpose</th>
                        <th className="px-4 py-3 border-b border-white/10">Location</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr>
                        <td className="px-4 py-3 font-medium text-white">Neon PostgreSQL</td>
                        <td className="px-4 py-3">Primary Database Hosting</td>
                        <td className="px-4 py-3">AWS (ap-southeast-1)</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-white">Vercel</td>
                        <td className="px-4 py-3">Web Hosting &amp; Analytics</td>
                        <td className="px-4 py-3">Global CDN</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-white">ImageKit</td>
                        <td className="px-4 py-3">Media &amp; Attachment Storage</td>
                        <td className="px-4 py-3">Global CDN</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-white">Resend</td>
                        <td className="px-4 py-3">Transactional Email Delivery</td>
                        <td className="px-4 py-3">United States</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-[#F1EFEA]">5. Third-Party Integrations &amp; Google API Services</h2>
                <p>
                  When you connect third-party integrations like Google Sheets, we only collect the minimum data necessary to provide the syncing service.
                </p>
                <ul className="list-disc space-y-2 pl-5 text-[#9A9D96]">
                  <li>
                    <strong className="text-[#F1EFEA]">Account Info:</strong> Connected account email or ID to identify your connection.
                  </li>
                  <li>
                    <strong className="text-[#F1EFEA]">OAuth Tokens:</strong> Securely encrypted access and refresh tokens used solely to append form submissions on your behalf.
                  </li>
                  <li>
                    <strong className="text-[#F1EFEA]">Spreadsheet Metadata:</strong> Basic identifiers like spreadsheet ID, worksheet name, and column headers needed for data mapping. We do not read, modify, or store your existing spreadsheet contents.
                  </li>
                </ul>
                <div className="mt-4 rounded-lg border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-[#9A9D96]">
                  <strong className="text-blue-400">Google API Services User Data Policy:</strong> Riven&apos;s use and transfer to any other app of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Google API Services User Data Policy</a>, including the Limited Use requirements.
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-[#F1EFEA]">6. Security Practices</h2>
                <p>
                  All network communications enforce SSL/TLS 1.3 encryption. Database storage is protected behind encrypted SSL connections, and user authentication session tokens are stored in secure HTTP-only cookies to safeguard against XSS and session hijacking. Third-party integration credentials are encrypted at rest.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-[#F1EFEA]">7. Data Retention &amp; User Control</h2>
                <p>
                  Form creators can permanently delete individual fields, forms, or submission records at any time directly through the Riven dashboard. Files deleted by form creators are automatically purged from our CDN storage provider. When you disconnect a third-party integration, all associated OAuth tokens are permanently deleted from our database.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-semibold text-[#F1EFEA]">8. User Rights &amp; Contact</h2>
                <p>
                  You have the right to access, rectify, or request deletion of your personal data. For privacy inquiries or data removal requests, please contact us at:
                </p>
                <p className="font-mono text-xs text-[#F1EFEA]">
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

