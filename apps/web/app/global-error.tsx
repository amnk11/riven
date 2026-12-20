"use client";

import { useEffect } from "react";
import Image from "next/image";
import { RefreshCw } from "lucide-react";
import posthog from "posthog-js";
import { Button } from "~/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-background text-foreground min-h-screen flex flex-col items-center justify-center p-4 selection:bg-primary selection:text-primary-foreground">
        <main className="w-full max-w-md p-6 sm:p-8 rounded-lg border border-border bg-card backdrop-blur-2xl text-center space-y-6 shadow-md">
          {/* Logo & Status Badge */}
          <div className="flex flex-col items-center gap-3">
            <Image
              src="/riven-logo.png"
              alt="Riven Logo"
              width={36}
              height={36}
              className="object-contain"
            />
          </div>

          {/* Heading & Details */}
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Something went wrong
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
              An unexpected error occurred while processing this page. You can attempt to reload the view.
            </p>
            {error?.digest && (
              <div className="pt-1">
                <code className="text-[10px] text-muted-foreground font-mono bg-background px-2 py-0.5 rounded-md border border-border">
                  Digest: {error.digest}
                </code>
              </div>
            )}
          </div>

          {/* Recovery Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <Button
              onClick={() => reset()}
              className="w-full sm:w-auto h-9 px-4 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 active:scale-[0.98] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <RefreshCw className="size-3.5 text-primary-foreground" />
              <span>Try Again</span>
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}