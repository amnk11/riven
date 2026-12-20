"use client";

import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import React, { useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import { authClient } from "@repo/auth/client";
import { Toaster } from "~/components/ui/sonner";

import { trpc } from "~/trpc/client";
import { createTRPCHttpBatchClientClient } from "~/trpc/create-client";

// queryClient will be initialized inside the provider

function PostHogIdentifier() {
  const { data: session } = authClient.useSession();
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    const user = session?.user;
    if (!user) {
      if (identifiedUserId.current) posthog.reset();
      identifiedUserId.current = null;
      return;
    }
    if (identifiedUserId.current === user.id) return;

    if (identifiedUserId.current) {
      posthog.reset();
    }

    posthog.identify(user.id);
    identifiedUserId.current = user.id;
  }, [session?.user]);

  return null;
}

export const GlobalProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const publicForm = usePathname().startsWith("/form/");
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        staleTime: 1000 * 60 * 5, // 5 minutes fresh data caching
      },
    },
  }));
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [createTRPCHttpBatchClientClient()],
    }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider
        key={publicForm ? "respondent" : "studio"}
        attribute={publicForm ? "class" : ["class", "data-riven-page"]}
        storageKey={publicForm ? "theme" : "riven:page-theme"}
        defaultTheme={publicForm ? "dark" : "system"}
        enableSystem
        disableTransitionOnChange
      >
        <trpc.Provider queryClient={queryClient} client={trpcClient}>
          {!publicForm && <span hidden data-studio-root="" />}
          <PostHogIdentifier />
          {children}
          <Toaster />
        </trpc.Provider>
      </NextThemesProvider>
    </QueryClientProvider>
  );
};
