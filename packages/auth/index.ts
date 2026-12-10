import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db, schema } from "@repo/database";
import { emailService } from "@repo/email";

const isProd =
  (process.env.NODE_ENV as string) === "production" ||
  (process.env.NODE_ENV as string) === "prod";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.BETTER_AUTH_URL ||
  process.env.CLIENT_URL ||
  "http://localhost:3000";

let baseURL = rawBaseUrl
  .trim()
  .replace(/\/$/, "")
  .replace(/\/api\/auth$/i, "")
  .replace(/\/api$/i, "");

if (!baseURL.startsWith("http://") && !baseURL.startsWith("https://")) {
  baseURL = `https://${baseURL}`;
}

const rawCookieDomain = process.env.COOKIE_DOMAIN;
const cookieDomain = rawCookieDomain
  ? rawCookieDomain.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^([^.])/, ".$1")
  : undefined;

const rawOrigins = [
  process.env.CLIENT_URL,
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.NEXT_PUBLIC_API_URL,
  process.env.BETTER_AUTH_URL,
  ...(!isProd ? ["http://localhost:3000","http://localhost:8000","http://127.0.0.1:3000","http://127.0.0.1:8000"] : []),
];

const trustedOrigins = Array.from(
  new Set(
    rawOrigins
      .filter(Boolean)
      .map((urlStr) => {
        try {
          const sanitized = (urlStr as string)
            .trim()
            .replace(/\/$/, "")
            .replace(/\/api\/auth$/i, "")
            .replace(/\/api$/i, "")
            .replace(/\/trpc$/i, "");
          return new URL(sanitized).origin;
        } catch {
          return urlStr as string;
        }
      })
  )
);

export const auth = betterAuth({
  baseURL,
  trustedOrigins,
  advanced: {
    crossSubDomainCookies: {
      enabled: isProd && !!cookieDomain,
      domain: cookieDomain,
    },
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: isProd,
    },
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      ...schema,
    },
  }),
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await emailService.sendWelcomeEmail({
            email: user.email,
            name: user.name || "User",
          });
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, token, url }) => {
      await emailService.sendPasswordReset({
        email: user.email,
        resetLink: url,
      });
    },
    onPasswordReset: async ({ user }) => {
      await emailService.sendPasswordResetSuccess({
        email: user.email,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: false,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await emailService.sendVerificationEmail({
        email: user.email,
        verificationUrl: url,
        name: user.name,
      });
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "github", "discord"],
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
    },
  },
});
