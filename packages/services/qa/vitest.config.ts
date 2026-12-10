import { defineConfig } from "vitest/config";
export default defineConfig({test:{include:["qa/**/*.integration.ts"],testTimeout:15000, env: { RESEND_API_KEY: "qa-only", EMAIL_FROM: "qa@example.invalid", INTEGRATION_ENCRYPTION_KEY: "0123456789abcdef".repeat(4) }}});
