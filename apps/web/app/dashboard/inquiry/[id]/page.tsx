"use client";

import Link from "next/link";
import { useEffect, useState, use } from "react";
import { CreateInquiry } from "~/components/landing/CreateInquiry";
import { readInquiry, type InquiryConfig } from "~/components/landing/inquiry-handoff";

export default function ResumeInquiry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [config, setConfig] = useState<InquiryConfig | null>();
  useEffect(() => { setConfig(readInquiry(id) ?? null); }, [id]);
  return (
    <main className="m-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Your project inquiry</h1>
      {config ? <CreateInquiry brief={config} inquiry={id} /> : config === null
        ? <p>This preview has expired or belongs to another tab. <Link className="underline" href="/">Configure a new inquiry</Link> or <Link className="underline" href="/dashboard">open your workspace</Link>.</p>
        : <p role="status">Loading your configuration…</p>}
    </main>
  );
}
