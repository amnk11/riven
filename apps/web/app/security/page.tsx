import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import AmbientBackground from "~/components/AmbientBackground";
import { SecurityFAQ } from "~/components/security/SecurityFAQ";
import { RequestFlowDiagram } from "~/components/security/RequestFlowDiagram";
import { BreadcrumbSchema, SecurityFAQSchema } from "~/components/seo-schemas";
import {
  Shield,
  Lock,
  CheckCircle2,
  Server,
  Zap,
  KeyRound,
  FileCode2,
  Database,
  Layers,
  Globe2,
  UserCheck,
  Cpu,
} from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in";

export const metadata: Metadata = {
  title: "Security",
  description:
    "Learn how Riven protects forms, responses, authentication, and infrastructure through layered security practices.",
  alternates: {
    canonical: "/security",
  },
  openGraph: {
    title: "Security | Riven",
    description:
      "Learn how Riven protects forms, responses, authentication, and infrastructure through layered security practices.",
    url: `${siteUrl}/security`,
    siteName: "Riven",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Riven Security Architecture",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Security | Riven",
    description:
      "Learn how Riven protects forms, responses, authentication, and infrastructure through layered security practices.",
    images: ["/og-image.png"],
  },
};

export default function SecurityPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0D0F10] text-[#F1EFEA]">
      <AmbientBackground />

      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Security", item: `${siteUrl}/security` }]} />

        <main className="mx-auto w-full max-w-5xl px-6 pt-28 sm:px-8 lg:px-10 lg:pt-36 pb-24">
          {/* Hero Section */}
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(241,239,234,0.08)] bg-sumi-surface px-4 py-1.5 text-xs font-medium text-[#F1EFEA] backdrop-blur-md sm:text-sm">
              <span className="size-1.5 rounded-full bg-[#D83A1E]" />
              <span>Built with Security from Day One</span>
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#F1EFEA] sm:text-5xl md:text-6xl">
              Security at Riven
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#9A9D96] sm:text-lg">
              Learn how Riven protects your forms, responses, and infrastructure through layered security practices.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[rgba(241,239,234,0.08)] bg-sumi-surface px-3 py-1 text-xs text-[#9A9D96]">
              <Shield className="size-3.5 text-[#D83A1E]" />
              <span>Version 1.0 • August 2026</span>
            </div>
          </div>

          {/* Main Content Container */}
          <div className="mt-16 space-y-16">
            {/* Introduction Section */}
            <section className="rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface/90 p-8 md:p-10 backdrop-blur-xl shadow-2xl">
              <h2 className="text-2xl font-bold text-[#F1EFEA] tracking-tight">Introduction</h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#9A9D96] sm:text-base">
                <p>
                  At <strong className="text-[#F1EFEA]">Riven</strong>, security and data privacy are foundational design principles. Every request, authentication flow, and database operation is designed with layered security controls to help protect customer data.
                </p>
                <p>
                  This post details <strong className="text-[#F1EFEA]">what technologies we use for security</strong>, <strong className="text-[#F1EFEA]">why we chose them</strong>, and <strong className="text-[#F1EFEA]">how our defense-in-depth architecture safeguards your data</strong> against modern web vulnerabilities.
                </p>
              </div>
            </section>

            {/* Security Architecture at a Glance */}
            <section>
              <div className="flex items-center gap-3">
                <Layers className="size-6 text-[#D83A1E]" />
                <h2 className="text-2xl font-bold text-[#F1EFEA] tracking-tight">
                  Security Architecture at a Glance
                </h2>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface/90 backdrop-blur-xl shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-[#9A9D96]">
                    <thead className="border-b border-sumi-border bg-[#1A1E21] text-xs font-semibold uppercase tracking-wider text-[#F1EFEA]">
                      <tr>
                        <th className="px-6 py-4">Security Domain</th>
                        <th className="px-6 py-4">Solution Implemented</th>
                        <th className="px-6 py-4">Primary Threat Mitigated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Authentication &amp; Sessions</td>
                        <td className="px-6 py-4 text-neutral-300">Better Auth + Secure HTTP-Only Cookies</td>
                        <td className="px-6 py-4 text-neutral-400">Session Hijacking, Account Takeover, CSRF</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">API &amp; Schema Validation</td>
                        <td className="px-6 py-4 text-neutral-300">tRPC v11 + Zod Schema Validation</td>
                        <td className="px-6 py-4 text-neutral-400">Parameter Tampering, Invalid Inputs, XSS Payload Delivery</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Data Layer</td>
                        <td className="px-6 py-4 text-neutral-300">Drizzle ORM + PostgreSQL Parameterized Queries</td>
                        <td className="px-6 py-4 text-neutral-400">SQL Injection (SQLi), Data Corruption</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Rate Limiting</td>
                        <td className="px-6 py-4 text-neutral-300">Tiered Express Rate Limiters</td>
                        <td className="px-6 py-4 text-neutral-400">Brute Force Attacks, Form Spam, DoS / DDoS</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Access Control</td>
                        <td className="px-6 py-4 text-neutral-300">Context-Aware Middleware (<code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white">authenticatedProcedure</code>)</td>
                        <td className="px-6 py-4 text-neutral-400">Unauthorized Access, Privilege Escalation</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Origin Protection</td>
                        <td className="px-6 py-4 text-neutral-300">Strict CORS Domain Whitelisting</td>
                        <td className="px-6 py-4 text-neutral-400">Cross-Origin Data Exfiltration</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* How Request Security Works (Data Flow Diagram) */}
            <section>
              <div className="flex items-center gap-3">
                <Cpu className="size-6 text-neutral-300" />
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  How Request Security Works (Data Flow)
                </h2>
              </div>
              <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
                Every request entering Riven undergoes multiple layers of verification before reaching application logic or the database:
              </p>

              {/* Data Flow Pipeline Cards */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/2.5 p-6 md:p-8 backdrop-blur-xl">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="relative rounded-xl border border-white/8 bg-neutral-900/50 p-5">
                    <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Step 1</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-white text-sm">
                      <Zap className="size-4 text-neutral-300" />
                      Rate Limiting Middleware
                    </div>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      Checks request limits per IP to stop brute-force &amp; spam attacks.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-white/8 bg-neutral-900/50 p-5">
                    <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Step 2</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-white text-sm">
                      <Globe2 className="size-4 text-neutral-300" />
                      CORS Origin Lockdown
                    </div>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      Verifies request origins against approved domain whitelist.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-white/8 bg-neutral-900/50 p-5">
                    <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Step 3</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-white text-sm">
                      <FileCode2 className="size-4 text-neutral-300" />
                      tRPC Router Validation
                    </div>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      Validates input structure against strict Zod runtime schemas.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-white/8 bg-neutral-900/50 p-5">
                    <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Step 4</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-white text-sm">
                      <UserCheck className="size-4 text-neutral-300" />
                      Procedure &amp; Session Check
                    </div>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      Routes through public or authenticated procedure logic.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-white/8 bg-neutral-900/50 p-5">
                    <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Step 5</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-white text-sm">
                      <Server className="size-4 text-neutral-300" />
                      Business Logic Execution
                    </div>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      Executes authorized application services &amp; validation rules.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-white/8 bg-neutral-900/50 p-5">
                    <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Step 6</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-white text-sm">
                      <Database className="size-4 text-neutral-300" />
                      Drizzle ORM &amp; PostgreSQL
                    </div>
                    <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                      Executes parameterized SQL queries safely into PostgreSQL.
                    </p>
                  </div>
                </div>

                {/* Visual Architecture Flowchart */}
                <RequestFlowDiagram />
              </div>
            </section>

            {/* Deep Dive: Our Core Security Layers */}
            <section className="space-y-10">
              <div className="flex items-center gap-3">
                <Shield className="size-6 text-neutral-300" />
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Deep Dive: Our Core Security Layers
                </h2>
              </div>

              {/* 1. Better Auth */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <KeyRound className="size-5 text-neutral-300" />
                  1. Authentication &amp; Session Management (<code className="rounded bg-white/10 px-2 py-0.5 font-mono text-sm font-normal text-white">Better Auth</code>)
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  We use <strong>Better Auth</strong>, an enterprise-grade authentication framework built specifically for modern TypeScript ecosystems.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    <strong className="text-white">Password Security</strong>: Passwords are never stored in plain text. Passwords are securely hashed before storage using Better Auth&apos;s configured password hashing implementation.
                  </li>
                  <li>
                    <strong className="text-white">Flexible &amp; Secure Login Methods</strong>: Users can authenticate via traditional passwordless/email workflows or linked OAuth 2.0 social providers (Google, GitHub, Discord).
                  </li>
                  <li>
                    <strong className="text-white">Strict Cookie Flags</strong>:
                    <ul className="mt-2 space-y-1.5 list-circle pl-5 text-neutral-400 text-xs sm:text-sm">
                      <li><code className="text-white font-mono">HttpOnly</code>: Session cookies cannot be accessed by JavaScript, protecting your session from Cross-Site Scripting (XSS) token theft.</li>
                      <li><code className="text-white font-mono">Secure</code>: Cookies are strictly restricted to encrypted <code className="text-white font-mono">https://</code> transmissions in production environments.</li>
                      <li><code className="text-white font-mono">SameSite=Lax</code>: Helps reduce the risk of Cross-Site Request Forgery (CSRF) attacks when combined with origin validation.</li>
                      <li><code className="text-white font-mono">Cross-Subdomain Scoping</code>: Scoped precisely to <code className="text-white font-mono">.rivenforms.in</code> to prevent unauthorized third-party origin access.</li>
                    </ul>
                  </li>
                  <li>
                    <strong className="text-white">No-Cache Auth Headers</strong>: Authentication endpoints set strict cache controls (<code className="text-white font-mono">Cache-Control: no-store, no-cache</code>) so sensitive credentials are never stored in intermediate CDN or browser caches.
                  </li>
                </ul>
              </div>

              {/* 2. tRPC + Zod */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <FileCode2 className="size-5 text-neutral-300" />
                  2. End-to-End Type Safety &amp; Data Validation (<code className="rounded bg-white/10 px-2 py-0.5 font-mono text-sm font-normal text-white">tRPC</code> + <code className="rounded bg-white/10 px-2 py-0.5 font-mono text-sm font-normal text-white">Zod</code>)
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  Unlike conventional REST APIs where request bodies can contain arbitrary, unvalidated JSON payloads, Riven uses <strong>tRPC</strong> backed by <strong>Zod schema validation</strong>.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    <strong className="text-white">Runtime Input Sanitization</strong>: Every input parameter (form field creation, title edits, submission payloads) must pass a strict Zod contract. Unexpected fields are stripped, and invalid data types are rejected immediately.
                  </li>
                  <li>
                    <strong className="text-white">Zero Untyped API Boundaries</strong>: TypeScript types are shared directly between frontend components and backend services. This guarantees that malformed requests are caught at compile time and rejected at runtime before touching core logic.
                  </li>
                </ul>
              </div>

              {/* 3. Drizzle ORM */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Database className="size-5 text-neutral-300" />
                  3. SQL Injection Protection (<code className="rounded bg-white/10 px-2 py-0.5 font-mono text-sm font-normal text-white">Drizzle ORM</code> + <code className="rounded bg-white/10 px-2 py-0.5 font-mono text-sm font-normal text-white">PostgreSQL</code>)
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  SQL Injection (SQLi) remains one of the most common and impactful web application vulnerabilities. Riven uses <strong>Drizzle ORM</strong> for database access, which executes standard database operations using parameterized queries instead of string-concatenated SQL.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    <strong className="text-white">Parameterized Queries</strong>: Drizzle translates database operations into parameterized PostgreSQL queries (<code className="text-white font-mono">$1</code>, <code className="text-white font-mono">$2</code>, ...). User input is treated as data rather than executable SQL, helping prevent SQL injection attacks in standard application queries.
                  </li>
                  <li>
                    <strong className="text-white">Relational Integrity</strong>: Foreign key constraints and cascading deletes (<code className="text-white font-mono">onDelete: &quot;cascade&quot;</code>) help maintain data consistency and prevent orphaned records.
                  </li>
                </ul>
              </div>

              {/* 4. Rate Limiting */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Zap className="size-5 text-neutral-300" />
                  4. Abuse Prevention &amp; Multi-Tiered Rate Limiting
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  To reduce abusive traffic, credential stuffing, and automated spam, Riven applies context-aware rate limiting across its API endpoints.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    <strong className="text-white">Authentication Endpoint Limiter</strong>: Restricted to <strong>30 requests per minute</strong> per IP. Prevents automated brute-force password guessing.
                  </li>
                  <li>
                    <strong className="text-white">Form Submission Limiter</strong>: Restricted to <strong>10 submissions per minute</strong> per endpoint. Prevents spam bots from flooding form creators with junk responses.
                  </li>
                  <li>
                    <strong className="text-white">General API &amp; tRPC Limiter</strong>: Cap of <strong>100 requests per minute</strong> across standard application routes to ensure overall platform stability and fair usage.
                  </li>
                </ul>
              </div>

              {/* 5. CORS */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Globe2 className="size-5 text-neutral-300" />
                  5. Cross-Origin Resource Sharing (CORS) &amp; Network Isolation
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  Riven enforces a strict origin validation strategy:
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    Cross-Origin requests are filtered at the application entry point. Only trusted domains (<code className="text-white font-mono">rivenforms.in</code>, <code className="text-white font-mono">www.rivenforms.in</code>, <code className="text-white font-mono">api.rivenforms.in</code>, and approved development origins) are granted access.
                  </li>
                  <li>
                    Requests originating from untrusted domains are rejected before application logic executes.
                  </li>
                </ul>
              </div>

              {/* 6. Access Control */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Lock className="size-5 text-neutral-300" />
                  6. Granular Access Control &amp; Protected Procedures
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  Authorization in Riven is enforced declaratively at the API layer:
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    <strong className="text-white"><code className="font-mono">publicProcedure</code></strong>: Reserved strictly for unauthenticated public actions, such as fetching a public form layout or submitting a response.
                  </li>
                  <li>
                    <strong className="text-white"><code className="font-mono">authenticatedProcedure</code></strong>: Secures all management operations (creating forms, editing fields, viewing response analytics, deleting records). Every call automatically extracts and verifies the session token using <code className="text-white font-mono">auth.api.getSession()</code>. Unauthenticated or invalid requests return a <code className="text-white font-mono">401 UNAUTHORIZED</code> response before protected business logic executes.
                  </li>
                </ul>
              </div>

              {/* 7. Secret Isolation */}
              <div className="rounded-2xl border border-white/10 bg-white/2.5 p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Server className="size-5 text-neutral-300" />
                  7. Modular Architecture &amp; Secret Isolation
                </h3>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                  Riven is engineered as a clean Turborepo monorepo with explicit package boundaries (<code className="text-white font-mono">@repo/auth</code>, <code className="text-white font-mono">@repo/database</code>, <code className="text-white font-mono">@repo/trpc</code>, <code className="text-white font-mono">@repo/email</code>).
                </p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-300 list-disc pl-5">
                  <li>
                    <strong className="text-white">Client-Server Secret Separation</strong>: Database credentials, OAuth secrets, and API keys reside exclusively in isolated server-side environment configurations (<code className="text-white font-mono">apps/api</code>, <code className="text-white font-mono">.env</code>). They are never bundled into or accessible by client-side browser JavaScript (<code className="text-white font-mono">apps/web</code>).
                  </li>
                </ul>
              </div>
            </section>

            {/* Threat Matrix & Protection Summary */}
            <section>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="size-6 text-neutral-300" />
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  Threat Matrix &amp; Protection Summary
                </h2>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/2.5 backdrop-blur-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-neutral-300">
                    <thead className="border-b border-white/10 bg-white/5 text-xs font-semibold uppercase tracking-wider text-white">
                      <tr>
                        <th className="px-6 py-4">Threat Vector</th>
                        <th className="px-6 py-4">Industry Risk</th>
                        <th className="px-6 py-4">Riven&apos;s Mitigation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">SQL Injection (SQLi)</td>
                        <td className="px-6 py-4 font-medium text-amber-400">High</td>
                        <td className="px-6 py-4 text-neutral-300">Drizzle ORM parameterized query generation.</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Cross-Site Scripting (XSS)</td>
                        <td className="px-6 py-4 font-medium text-amber-400">High</td>
                        <td className="px-6 py-4 text-neutral-300">React/Next.js automatic output encoding + <code className="text-white font-mono text-xs">HttpOnly</code> session cookies.</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Cross-Site Request Forgery (CSRF)</td>
                        <td className="px-6 py-4 font-medium text-yellow-400">Medium</td>
                        <td className="px-6 py-4 text-neutral-300"><code className="text-white font-mono text-xs">SameSite=Lax</code> cookie flags + origin verification.</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Credential Stuffing / Brute Force</td>
                        <td className="px-6 py-4 font-medium text-amber-400">High</td>
                        <td className="px-6 py-4 text-neutral-300">Tiered rate limiting (30 req/min on Auth endpoints).</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Form Spam &amp; Bot Flooding</td>
                        <td className="px-6 py-4 font-medium text-amber-400">High</td>
                        <td className="px-6 py-4 text-neutral-300">Targeted rate limiting (10 submissions/min) + schema validation.</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Unauthorized Data Access</td>
                        <td className="px-6 py-4 font-medium text-red-400">Critical</td>
                        <td className="px-6 py-4 text-neutral-300">Enforced <code className="text-white font-mono text-xs">authenticatedProcedure</code> session verification on all private routes.</td>
                      </tr>
                      <tr className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">Man-in-the-Middle (MitM)</td>
                        <td className="px-6 py-4 font-medium text-red-400">Critical</td>
                        <td className="px-6 py-4 text-neutral-300">Mandatory HTTPS / TLS encryption in transit + <code className="text-white font-mono text-xs">Secure</code> cookies.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Frequently Asked Questions (FAQ) */}
            <section>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Frequently Asked Questions (FAQ)
              </h2>

              <SecurityFAQ />
              <SecurityFAQSchema />
            </section>

            {/* Closing Tagline */}
            <div className="text-center pt-8 border-t border-white/10">
              <p className="text-sm italic text-neutral-400">
                Built with security, speed, and developer experience at heart.
              </p>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
