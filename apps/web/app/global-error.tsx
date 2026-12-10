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
      <body className="bg-[#0D0F10] text-[#F1EFEA] min-h-screen flex flex-col items-center justify-center p-4 selection:bg-[#F1EFEA] selection:text-[#0D0F10]">
        <main className="w-full max-w-md p-6 sm:p-8 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.16)] bg-sumi-surface backdrop-blur-2xl text-center space-y-6 shadow-2xl">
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
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F1EFEA]">
              Something went wrong
            </h1>
            <p className="text-xs text-[#9A9D96] leading-relaxed max-w-xs mx-auto">
              An unexpected error occurred while processing this page. You can attempt to reload the view.
            </p>
            {error?.digest && (
              <div className="pt-1">
                <code className="text-[10px] text-slate-text font-mono bg-[#0D0F10] px-2 py-0.5 rounded-md border border-[rgba(241,239,234,0.05)]">
                  Digest: {error.digest}
                </code>
              </div>
            )}
          </div>

          {/* Recovery Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <Button
              onClick={() => reset()}
              className="w-full sm:w-auto h-9 px-4 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs hover:bg-[#FFFFFF] active:scale-[0.98] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <RefreshCw className="size-3.5 text-[#0D0F10]" />
              <span>Try Again</span>
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}