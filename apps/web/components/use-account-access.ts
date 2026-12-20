"use client";

import { useState } from "react";
import { authClient } from "@repo/auth/client";
import posthog from "posthog-js";

const unavailable = "Account access is temporarily unavailable. Please try again shortly.";

export function useAccountAccess(inquiry?: string) {
  const callbackURL = inquiry ? "/dashboard/inquiry/" + inquiry : "/dashboard";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function request(
    send: () => Promise<{ error: { status: number; message?: string } | null }>,
    success?: () => void,
  ) {
    setError(null);
    setLoading(true);
    try {
      const result = await send();
      if (result.error) {
        const { status, message } = result.error;
        if (status === 429) setError("Too many attempts. Wait a moment before trying again.");
        else if (status >= 500) setError(unavailable);
        else setError(message || "Please check your details and try again.");
      } else {
        success?.();
      }
    } catch {
      setError("Couldn’t reach Riven. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function emailAccess(data: { email: string; password: string; name?: string }) {
    const credentials = { email: data.email.trim(), password: data.password, callbackURL };
    const name = data.name;
    return request(
      () =>
        name === undefined
          ? authClient.signIn.email(credentials)
          : authClient.signUp.email({ ...credentials, name: name.trim() }),
      () => {
        if (name === undefined) posthog.capture("user_logged_in", { login_method: "email" });
        else posthog.capture("account_created", { signup_method: "email" });
        // Start the authenticated tree with the new cookie and a fresh query cache.
        window.location.assign(callbackURL);
      },
    );
  }

  function googleAccess(action: "login" | "signup") {
    const provider = "google";
    posthog.capture(`social_${action}_started`, { provider });
    return request(() => authClient.signIn.social({ provider, callbackURL }));
  }

  return { loading, error, emailAccess, googleAccess };
}
