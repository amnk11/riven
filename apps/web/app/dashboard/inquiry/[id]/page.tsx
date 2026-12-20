"use client";

import Link from "next/link";
import { useEffect, useState, use } from "react";
import { CreateInquiry } from "~/components/landing/CreateInquiry";
import { readInquiry, type InquiryConfig } from "~/components/landing/inquiry-handoff";

export default function ResumeInquiry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [config, setConfig] = useState<InquiryConfig | null>();
  useEffect(() => {
    setConfig(readInquiry(id) ?? null);
  }, [id]);
  return (
    <main className="m-auto w-full max-w-lg p-5">
      <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm sm:p-9">
        <h1 className="mb-4 text-3xl font-medium tracking-tight">Your project inquiry</h1>
        {config ? (
          <div className="[&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-md [&_button]:bg-primary [&_button]:px-4 [&_button]:py-3 [&_button]:text-primary-foreground [&_small]:mt-3 [&_small]:block">
            <CreateInquiry brief={config} inquiry={id} />
          </div>
        ) : config === null ? (
          <>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This preview has expired or belongs to another tab. Open the original tab or start
              again.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm font-medium">
              <Link
                className="rounded-md bg-primary px-4 py-3 text-primary-foreground hover:bg-primary/90"
                href="/#create"
              >
                Configure a new inquiry
              </Link>
              <Link className="py-3 hover:underline" href="/dashboard">
                Open workspace
              </Link>
            </div>
          </>
        ) : (
          <p role="status">Loading your configuration…</p>
        )}
      </div>
    </main>
  );
}
