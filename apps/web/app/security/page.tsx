import type { Metadata } from "next";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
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
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">

      <div className="relative z-10">
        <LandingNavbar />
        <BreadcrumbSchema items={[{ name: "Security", item: `${siteUrl}/security` }]} />

        <main className="mx-auto w-full max-w-5xl px-6 pt-28 sm:px-8 lg:px-10 lg:pt-36 pb-24">
          <header className="studio-intro">
            <h1>Security at Riven</h1>
            <p className="text-muted-foreground">
              How Riven protects your account, forms and responses from sign-in to storage.
            </p>
          </header>
          <div className="space-y-12 border-t border-border pt-8 sm:space-y-16">
            {/* Security Architecture at a Glance */}
            <section>
              <div className="flex items-center gap-3">
                <Layers className="size-6 text-studio-brand" />
                <h2 className="text-2xl font-semibold text-foreground tracking-tight">
                  Security Architecture at a Glance
                </h2>
              </div>

              <div className="mt-6 overflow-hidden rounded-lg border border-border bg-card">
                <div role="region" aria-label="Security architecture" tabIndex={0} className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                  <table className="w-full min-w-[640px] text-left text-sm text-muted-foreground">
                    <thead className="border-b border-border bg-secondary text-xs font-semibold uppercase tracking-wider text-foreground">
                      <tr>
                        <th className="px-6 py-4">Security Domain</th>
                        <th className="px-6 py-4">Solution Implemented</th>
                        <th className="px-6 py-4">Primary Threat Mitigated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Authentication &amp; Sessions</td>
                        <td className="px-6 py-4 text-muted-foreground">Better Auth + Secure HTTP-Only Cookies</td>
                        <td className="px-6 py-4 text-muted-foreground">Session Hijacking, Account Takeover, CSRF</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">API &amp; Schema Validation</td>
                        <td className="px-6 py-4 text-muted-foreground">tRPC v11 + Zod Schema Validation</td>
                        <td className="px-6 py-4 text-muted-foreground">Parameter Tampering, Invalid Inputs, XSS Payload Delivery</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Data Layer</td>
                        <td className="px-6 py-4 text-muted-foreground">Drizzle ORM + PostgreSQL Parameterized Queries</td>
                        <td className="px-6 py-4 text-muted-foreground">SQL Injection (SQLi), Data Corruption</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Rate Limiting</td>
                        <td className="px-6 py-4 text-muted-foreground">Tiered Express Rate Limiters</td>
                        <td className="px-6 py-4 text-muted-foreground">Brute Force Attacks, Form Spam, DoS / DDoS</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Access Control</td>
                        <td className="px-6 py-4 text-muted-foreground">Context-Aware Middleware (<code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">authenticatedProcedure</code>)</td>
                        <td className="px-6 py-4 text-muted-foreground">Unauthorized Access, Privilege Escalation</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Origin Protection</td>
                        <td className="px-6 py-4 text-muted-foreground">Strict CORS Domain Whitelisting</td>
                        <td className="px-6 py-4 text-muted-foreground">Cross-Origin Data Exfiltration</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* How Request Security Works (Data Flow Diagram) */}
            <section>
              <div className="flex items-center gap-3">
                <Cpu className="size-6 text-muted-foreground" />
                <h2 className="text-2xl font-semibold text-foreground tracking-tight">
                  How Request Security Works (Data Flow)
                </h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Every request entering Riven undergoes multiple layers of verification before reaching application logic or the database:
              </p>

              {/* Data Flow Pipeline Cards */}
              <div className="mt-6 rounded-lg border border-border bg-secondary p-6 md:p-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="relative rounded-xl border border-border bg-card p-5">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step 1</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-foreground text-sm">
                      <Zap className="size-4 text-muted-foreground" />
                      Rate Limiting Middleware
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      Checks request limits per IP to stop brute-force &amp; spam attacks.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-border bg-card p-5">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step 2</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-foreground text-sm">
                      <Globe2 className="size-4 text-muted-foreground" />
                      CORS Origin Lockdown
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      Verifies request origins against approved domain whitelist.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-border bg-card p-5">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step 3</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-foreground text-sm">
                      <FileCode2 className="size-4 text-muted-foreground" />
                      tRPC Router Validation
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      Validates input structure against strict Zod runtime schemas.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-border bg-card p-5">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step 4</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-foreground text-sm">
                      <UserCheck className="size-4 text-muted-foreground" />
                      Procedure &amp; Session Check
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      Routes through public or authenticated procedure logic.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-border bg-card p-5">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step 5</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-foreground text-sm">
                      <Server className="size-4 text-muted-foreground" />
                      Business Logic Execution
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      Executes authorized application services &amp; validation rules.
                    </p>
                  </div>

                  <div className="relative rounded-xl border border-border bg-card p-5">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Step 6</div>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-foreground text-sm">
                      <Database className="size-4 text-muted-foreground" />
                      Drizzle ORM &amp; PostgreSQL
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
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
                <Shield className="size-6 text-muted-foreground" />
                <h2 className="text-2xl font-semibold text-foreground tracking-tight">
                  Deep Dive: Our Core Security Layers
                </h2>
              </div>

              {/* 1. Better Auth */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <KeyRound className="size-5 text-muted-foreground" />
                  1. Authentication &amp; Session Management (<code className="rounded bg-secondary px-2 py-0.5 font-mono text-sm font-normal text-foreground">Better Auth</code>)
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  We use <strong>Better Auth</strong>, an enterprise-grade authentication framework built specifically for modern TypeScript ecosystems.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <strong className="text-foreground">Password Security</strong>: Passwords are never stored in plain text. Passwords are securely hashed before storage using Better Auth&apos;s configured password hashing implementation.
                  </li>
                  <li>
                    <strong className="text-foreground">Account access</strong> supports email and password or Google sign-in.
                  </li>
                  <li>
                    <strong className="text-foreground">Strict Cookie Flags</strong>:
                    <ul className="mt-2 space-y-1.5 list-circle pl-5 text-muted-foreground text-xs sm:text-sm">
                      <li><code className="text-foreground font-mono">HttpOnly</code>: Session cookies cannot be accessed by JavaScript, protecting your session from Cross-Site Scripting (XSS) token theft.</li>
                      <li><code className="text-foreground font-mono">Secure</code>: Cookies are strictly restricted to encrypted <code className="text-foreground font-mono">https://</code> transmissions in production environments.</li>
                      <li><code className="text-foreground font-mono">SameSite=Lax</code>: Helps reduce the risk of Cross-Site Request Forgery (CSRF) attacks when combined with origin validation.</li>
                      <li><code className="text-foreground font-mono">Cross-Subdomain Scoping</code>: Scoped precisely to <code className="text-foreground font-mono">.rivenforms.in</code> to prevent unauthorized third-party origin access.</li>
                    </ul>
                  </li>
                  <li>
                    <strong className="text-foreground">No-Cache Auth Headers</strong>: Authentication endpoints set strict cache controls (<code className="text-foreground font-mono">Cache-Control: no-store, no-cache</code>) so sensitive credentials are never stored in intermediate CDN or browser caches.
                  </li>
                </ul>
              </div>

              {/* 2. tRPC + Zod */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <FileCode2 className="size-5 text-muted-foreground" />
                  2. End-to-End Type Safety &amp; Data Validation (<code className="rounded bg-secondary px-2 py-0.5 font-mono text-sm font-normal text-foreground">tRPC</code> + <code className="rounded bg-secondary px-2 py-0.5 font-mono text-sm font-normal text-foreground">Zod</code>)
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  Unlike conventional REST APIs where request bodies can contain arbitrary, unvalidated JSON payloads, Riven uses <strong>tRPC</strong> backed by <strong>Zod schema validation</strong>.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <strong className="text-foreground">Runtime Input Sanitization</strong>: Every input parameter (form field creation, title edits, submission payloads) must pass a strict Zod contract. Unexpected fields are stripped, and invalid data types are rejected immediately.
                  </li>
                  <li>
                    <strong className="text-foreground">Zero Untyped API Boundaries</strong>: TypeScript types are shared directly between frontend components and backend services. This guarantees that malformed requests are caught at compile time and rejected at runtime before touching core logic.
                  </li>
                </ul>
              </div>

              {/* 3. Drizzle ORM */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <Database className="size-5 text-muted-foreground" />
                  3. SQL Injection Protection (<code className="rounded bg-secondary px-2 py-0.5 font-mono text-sm font-normal text-foreground">Drizzle ORM</code> + <code className="rounded bg-secondary px-2 py-0.5 font-mono text-sm font-normal text-foreground">PostgreSQL</code>)
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  SQL Injection (SQLi) remains one of the most common and impactful web application vulnerabilities. Riven uses <strong>Drizzle ORM</strong> for database access, which executes standard database operations using parameterized queries instead of string-concatenated SQL.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <strong className="text-foreground">Parameterized Queries</strong>: Drizzle translates database operations into parameterized PostgreSQL queries (<code className="text-foreground font-mono">$1</code>, <code className="text-foreground font-mono">$2</code>, ...). User input is treated as data rather than executable SQL, helping prevent SQL injection attacks in standard application queries.
                  </li>
                  <li>
                    <strong className="text-foreground">Relational Integrity</strong>: Foreign key constraints and cascading deletes (<code className="text-foreground font-mono">onDelete: &quot;cascade&quot;</code>) help maintain data consistency and prevent orphaned records.
                  </li>
                </ul>
              </div>

              {/* 4. Rate Limiting */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <Zap className="size-5 text-muted-foreground" />
                  4. Abuse Prevention &amp; Multi-Tiered Rate Limiting
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  To reduce abusive traffic, credential stuffing, and automated spam, Riven applies context-aware rate limiting across its API endpoints.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <strong className="text-foreground">Authentication Endpoint Limiter</strong>: Restricted to <strong>30 requests per minute</strong> per IP. Prevents automated brute-force password guessing.
                  </li>
                  <li>
                    <strong className="text-foreground">Form Submission Limiter</strong>: Restricted to <strong>10 submissions per minute</strong> per endpoint. Prevents spam bots from flooding form creators with junk responses.
                  </li>
                  <li>
                    <strong className="text-foreground">General API &amp; tRPC Limiter</strong>: Cap of <strong>100 requests per minute</strong> across standard application routes to ensure overall platform stability and fair usage.
                  </li>
                </ul>
              </div>

              {/* 5. CORS */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <Globe2 className="size-5 text-muted-foreground" />
                  5. Cross-Origin Resource Sharing (CORS) &amp; Network Isolation
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  Riven enforces a strict origin validation strategy:
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    Cross-Origin requests are filtered at the application entry point. Only trusted domains (<code className="text-foreground font-mono">rivenforms.in</code>, <code className="text-foreground font-mono">www.rivenforms.in</code>, <code className="text-foreground font-mono">api.rivenforms.in</code>, and approved development origins) are granted access.
                  </li>
                  <li>
                    Requests originating from untrusted domains are rejected before application logic executes.
                  </li>
                </ul>
              </div>

              {/* 6. Access Control */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <Lock className="size-5 text-muted-foreground" />
                  6. Granular Access Control &amp; Protected Procedures
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  Authorization in Riven is enforced declaratively at the API layer:
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <strong className="text-foreground"><code className="font-mono">publicProcedure</code></strong>: Reserved strictly for unauthenticated public actions, such as fetching a public form layout or submitting a response.
                  </li>
                  <li>
                    <strong className="text-foreground"><code className="font-mono">authenticatedProcedure</code></strong>: Secures all management operations (creating forms, editing fields, viewing response analytics, deleting records). Every call automatically extracts and verifies the session token using <code className="text-foreground font-mono">auth.api.getSession()</code>. Unauthenticated or invalid requests return a <code className="text-foreground font-mono">401 UNAUTHORIZED</code> response before protected business logic executes.
                  </li>
                </ul>
              </div>

              {/* 7. Secret Isolation */}
              <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
                <h3 className="text-xl font-semibold text-foreground flex items-center gap-3">
                  <Server className="size-5 text-muted-foreground" />
                  7. Modular Architecture &amp; Secret Isolation
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  Riven is engineered as a clean Turborepo monorepo with explicit package boundaries (<code className="text-foreground font-mono">@repo/auth</code>, <code className="text-foreground font-mono">@repo/database</code>, <code className="text-foreground font-mono">@repo/trpc</code>, <code className="text-foreground font-mono">@repo/email</code>).
                </p>
                <ul className="mt-4 space-y-3 text-sm text-muted-foreground list-disc pl-5">
                  <li>
                    <strong className="text-foreground">Client-Server Secret Separation</strong>: Database credentials, OAuth secrets, and API keys reside exclusively in isolated server-side environment configurations (<code className="text-foreground font-mono">apps/api</code>, <code className="text-foreground font-mono">.env</code>). They are never bundled into or accessible by client-side browser JavaScript (<code className="text-foreground font-mono">apps/web</code>).
                  </li>
                </ul>
              </div>
            </section>

            {/* Threat Matrix & Protection Summary */}
            <section>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="size-6 text-muted-foreground" />
                <h2 className="text-2xl font-semibold text-foreground tracking-tight">
                  Threat Matrix &amp; Protection Summary
                </h2>
              </div>

              <div className="mt-6 overflow-hidden rounded-lg border border-border bg-secondary">
                <div role="region" aria-label="Threat matrix" tabIndex={0} className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                  <table className="w-full min-w-[640px] text-left text-sm text-muted-foreground">
                    <thead className="border-b border-border bg-secondary text-xs font-semibold uppercase tracking-wider text-foreground">
                      <tr>
                        <th className="px-6 py-4">Threat Vector</th>
                        <th className="px-6 py-4">Industry Risk</th>
                        <th className="px-6 py-4">Riven&apos;s Mitigation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">SQL Injection (SQLi)</td>
                        <td className="px-6 py-4 font-medium text-amber-700 dark:text-amber-400">High</td>
                        <td className="px-6 py-4 text-muted-foreground">Drizzle ORM parameterized query generation.</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Cross-Site Scripting (XSS)</td>
                        <td className="px-6 py-4 font-medium text-amber-700 dark:text-amber-400">High</td>
                        <td className="px-6 py-4 text-muted-foreground">React/Next.js automatic output encoding + <code className="text-foreground font-mono text-xs">HttpOnly</code> session cookies.</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Cross-Site Request Forgery (CSRF)</td>
                        <td className="px-6 py-4 font-medium text-yellow-400">Medium</td>
                        <td className="px-6 py-4 text-muted-foreground"><code className="text-foreground font-mono text-xs">SameSite=Lax</code> cookie flags + origin verification.</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Credential Stuffing / Brute Force</td>
                        <td className="px-6 py-4 font-medium text-amber-700 dark:text-amber-400">High</td>
                        <td className="px-6 py-4 text-muted-foreground">Tiered rate limiting (30 req/min on Auth endpoints).</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Form Spam &amp; Bot Flooding</td>
                        <td className="px-6 py-4 font-medium text-amber-700 dark:text-amber-400">High</td>
                        <td className="px-6 py-4 text-muted-foreground">Targeted rate limiting (10 submissions/min) + schema validation.</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Unauthorized Data Access</td>
                        <td className="px-6 py-4 font-medium text-red-700 dark:text-red-400">Critical</td>
                        <td className="px-6 py-4 text-muted-foreground">Enforced <code className="text-foreground font-mono text-xs">authenticatedProcedure</code> session verification on all private routes.</td>
                      </tr>
                      <tr className="hover:bg-secondary transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">Man-in-the-Middle (MitM)</td>
                        <td className="px-6 py-4 font-medium text-red-700 dark:text-red-400">Critical</td>
                        <td className="px-6 py-4 text-muted-foreground">Mandatory HTTPS / TLS encryption in transit + <code className="text-foreground font-mono text-xs">Secure</code> cookies.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Frequently Asked Questions (FAQ) */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground tracking-tight">
                Frequently Asked Questions (FAQ)
              </h2>

              <SecurityFAQ />
              <SecurityFAQSchema />
            </section>

            {/* Closing Tagline */}
            <div className="text-center pt-8 border-t border-border">
              <p className="text-sm italic text-muted-foreground">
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
