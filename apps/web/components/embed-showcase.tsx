"use client";

import React, { useState } from "react";
import {
  Copy,
  Check,
  ArrowRight,
  Radio,
} from "lucide-react";

type CodeSnippetTab = "html" | "react" | "events";

interface EventLog {
  id: string;
  time: string;
  type: string;
  payload: string;
}

export function EmbedShowcase() {
  const [activeTab, setActiveTab] = useState<CodeSnippetTab>("react");
  const [copied, setCopied] = useState(false);

  // Simulated host form state
  const [hostName, setHostName] = useState("Aman");
  const [hostEmail, setHostEmail] = useState("aman@enterprise.dev");
  const [hostSubmitted, setHostSubmitted] = useState(false);

  // Live postMessage Event Logs
  const [eventLogs, setEventLogs] = useState<EventLog[]>([
    {
      id: "1",
      time: "00:01",
      type: "RIVEN_READY",
      payload: '{ formId: "studio_intake", mode: "classic", theme: "modern-minimal" }',
    },
    {
      id: "2",
      time: "00:02",
      type: "RIVEN_RESIZE",
      payload: "{ height: 420, width: 680 }",
    },
  ]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleHostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHostSubmitted(true);

    const now = new Date();
    const timeStr = `${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

    setEventLogs((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        time: timeStr,
        type: "RIVEN_SUBMIT",
        payload: `{ formId: "studio_intake", success: true, submissionId: "sub_${Math.random().toString(36).substring(2, 7)}" }`,
      },
    ]);
  };

  const handleResetHost = () => {
    setHostSubmitted(false);
  };

  const codeSnippets: Record<CodeSnippetTab, string> = {
    html: `<!-- Standard HTML / Webflow / WordPress Embed -->
<iframe
  src="https://rivenforms.in/form/studio_intake?embed=true"
  width="100%"
  height="460"
  loading="lazy"
  frameborder="0"
  style="border:0;border-radius:16px;overflow:hidden;width:100%;min-height:460px;"
  title="Riven Project Intake"
  allowfullscreen>
</iframe>`,
    react: `// Next.js (App Router) & React Component
export function ProjectIntakeEmbed() {
  return (
    <iframe
      src="https://rivenforms.in/form/studio_intake?embed=true"
      width="100%"
      height="460"
      loading="lazy"
      style={{
        border: 0,
        borderRadius: "16px",
        overflow: "hidden",
        width: "100%",
        minHeight: "460px",
      }}
      title="Riven Project Intake"
      allowFullScreen
    />
  );
}`,
    events: `// Type-Safe postMessage Event Bridge
useEffect(() => {
  function handleRivenMessage(event: MessageEvent) {
    if (event.data?.type === "RIVEN_SUBMIT") {
      console.log("Form Completed:", event.data.payload);
      // Trigger conversion pixel, custom toast, or redirect!
    }
    if (event.data?.type === "RIVEN_RESIZE") {
      setIframeHeight(event.data.payload.height);
    }
  }

  window.addEventListener("message", handleRivenMessage);
  return () => window.removeEventListener("message", handleRivenMessage);
}, []);`,
  };

  return (
    <section id="developer-embed" className="relative w-full overflow-hidden py-14 sm:py-24 md:py-36 border-t border-[rgba(241,239,234,0.07)]">
      <div className="relative z-10 mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 xl:px-12">
        {/* Section header */}
        <div className="max-w-4xl space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[1.08] sm:leading-[1.04] tracking-[-0.035em] text-[#F1EFEA]">
            Embed anywhere without breaking your layout.
          </h2>
          <p className="mt-2 sm:mt-4 max-w-2xl text-xs sm:text-sm lg:text-base leading-relaxed text-[#9A9D96]">
            Drop forms into Next.js, Webflow, Framer, or static HTML. Iframes auto-resize dynamically and dispatch structured postMessage events to your host window.
          </p>
        </div>

        {/* Two-column layout */}
        <div className="mt-8 sm:mt-10 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
          
          {/* Left: Code snippets */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-4">
            {/* Tab selector */}
            <div className="flex items-center justify-between gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#131618] backdrop-blur-md">
              <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none">
                {(
                  [
                    { id: "react", label: "Next.js / React" },
                    { id: "html", label: "HTML / Webflow" },
                    { id: "events", label: "postMessage Bridge" },
                  ] as const
                ).map(({ id, label }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[34px] ${
                        active
                          ? "bg-[#22272B] text-[#F1EFEA] font-semibold border border-[rgba(241,239,234,0.14)] shadow-xs"
                          : "text-[#9A9D96] hover:text-[#F1EFEA]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleCopy(codeSnippets[activeTab])}
                className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[11px] sm:text-xs text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] transition-all cursor-pointer shrink-0 min-h-[34px]"
              >
                {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                <span className="font-mono text-[10px] sm:text-[11px]">{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>

            {/* Code block */}
            <div className="relative rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#0D0F10] p-3.5 sm:p-5 font-mono text-[11px] sm:text-xs text-[#F1EFEA] shadow-2xl overflow-x-auto">
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[rgba(241,239,234,0.08)] text-[10px] sm:text-[11px] text-[#626660]">
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <span className="size-1.5 rounded-full bg-[#D83A1E]" />
                  <span className="text-[#9A9D96]">
                    {activeTab === "react"
                      ? "ProjectIntakeEmbed.tsx"
                      : activeTab === "html"
                        ? "embed.html"
                        : "useRivenEvents.ts"}
                  </span>
                </span>
                <span className="text-[10px] text-[#626660]">TypeScript / UTF-8</span>
              </div>

              <pre className="overflow-x-auto leading-relaxed text-[#F1EFEA] scrollbar-thin text-[11px] sm:text-xs">
                <code>{codeSnippets[activeTab]}</code>
              </pre>
            </div>

           
          </div>

          {/* Right: Live preview */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-4">
            
            {/* Browser mockup */}
            <div className="relative rounded-[20px] sm:rounded-[24px] border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] p-3 sm:p-4 backdrop-blur-2xl shadow-2xl space-y-2.5 sm:space-y-3">
              
              {/* URL bar */}
              <div className="flex items-center justify-between px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[#1A1E21] border border-[rgba(241,239,234,0.08)] text-xs">
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden">
                  <span className="size-1.5 rounded-full bg-[#D83A1E] shrink-0" />
                  <span className="font-mono text-[10px] sm:text-[11px] text-[#9A9D96] truncate max-w-[170px] sm:max-w-none">
                    https://your-company.com/contact
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#9A9D96] font-mono text-[10px] font-bold shrink-0">
                  HOST APP
                </span>
              </div>

              {/* Page viewport */}
              <div className="p-3 sm:p-4 rounded-xl bg-[#0D0F10] border border-[rgba(241,239,234,0.08)] space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[rgba(241,239,234,0.08)]">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#D83A1E] font-bold">
                      RIVEN EMBEDDED FORM
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-[#F1EFEA]">Project Consultation Intake</h4>
                  </div>
                  <span className="text-[10px] text-[#626660] font-mono">auto-height</span>
                </div>

                {!hostSubmitted ? (
                  <form onSubmit={handleHostSubmit} className="space-y-2.5 sm:space-y-3">
                    <div className="space-y-1">
                      <label htmlFor="embed-demo-name" className="text-xs text-[#9A9D96] font-medium">
                        Your Name
                      </label>
                      <input
                        id="embed-demo-name"
                        name="name"
                        autoComplete="name"
                        type="text"
                        required
                        value={hostName}
                        onChange={(e) => setHostName(e.target.value)}
                        className="w-full h-10 sm:h-8 px-3 text-base sm:text-xs rounded-lg bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="embed-demo-email" className="text-xs text-[#9A9D96] font-medium">
                        Work Email
                      </label>
                      <input
                        id="embed-demo-email"
                        name="email"
                        autoComplete="email"
                        type="email"
                        required
                        value={hostEmail}
                        onChange={(e) => setHostEmail(e.target.value)}
                        className="w-full h-10 sm:h-8 px-3 text-base sm:text-xs rounded-lg bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-10.5 sm:h-9 rounded-lg bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#FFFFFF] transition-all cursor-pointer shadow-[0_4px_16px_rgba(241,239,234,0.15)] min-h-[42px]"
                    >
                      <span>Submit Embedded Form</span>
                      <ArrowRight className="size-3" />
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-3 sm:py-4 space-y-2">
                    <div className="size-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-sm">
                      ✓
                    </div>
                    <p className="text-xs font-bold text-[#F1EFEA]">Response Captured!</p>
                    <p className="text-[11px] text-[#9A9D96]">
                      The event bridge emitted <code className="text-emerald-400">RIVEN_SUBMIT</code> to the host page.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetHost}
                      className="text-[11px] text-[#F1EFEA] underline cursor-pointer pt-1 block mx-auto hover:text-white"
                    >
                      Reset Demo Form ↺
                    </button>
                  </div>
                )}
              </div>

              {/* Event log */}
              <div className="rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] p-2.5 sm:p-3 font-mono text-[10px] sm:text-[11px] space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-[#626660] pb-1 border-b border-[rgba(241,239,234,0.06)]">
                  <span className="flex items-center gap-1.5">
                    <Radio className="size-3 text-[#D83A1E] animate-pulse" />
                    <span>Live postMessage Event Stream</span>
                  </span>
                  <span>window.onmessage</span>
                </div>

                <div className="space-y-1 max-h-24 overflow-y-auto pt-1">
                  {eventLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-1.5 sm:gap-2 text-[#9A9D96]">
                      <span className="text-[#626660] shrink-0">[{log.time}]</span>
                      <span className="text-emerald-400 font-bold shrink-0">{log.type}</span>
                      <span className="text-[#F1EFEA] truncate">{log.payload}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
