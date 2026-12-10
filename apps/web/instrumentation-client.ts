import posthog from "posthog-js";

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if (projectToken && posthogHost) {
  posthog.init(projectToken, {
    api_host: posthogHost,
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
}
