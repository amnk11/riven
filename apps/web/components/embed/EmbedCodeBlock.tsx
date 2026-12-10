"use client";

import { useState, useCallback, useMemo } from "react";
import { Copy, Check, Code, FileCode, Layers } from "lucide-react";
import { Button } from "~/components/ui/button";
import posthog from "posthog-js";
import {
  generateIframeSnippet,
  generateReactSnippet,
  generateWebflowSnippet,
  getAppBaseUrl,
} from "~/lib/embed/iframe";

interface EmbedCodeBlockProps {
  formId: string;
  formTitle?: string;
  height: number;
}

type Framework = "html" | "react" | "webflow";

export function EmbedCodeBlock({ formId, formTitle, height }: EmbedCodeBlockProps) {
  const [activeTab, setActiveTab] = useState<Framework>("html");
  const [copied, setCopied] = useState(false);

  const baseUrl = useMemo(() => getAppBaseUrl(), []);

  const snippets: Record<Framework, string> = useMemo(
    () => ({
      html: generateIframeSnippet({ formId, height, title: formTitle, baseUrl }),
      react: generateReactSnippet({ formId, height, title: formTitle, baseUrl }),
      webflow: generateWebflowSnippet({ formId, height, title: formTitle, baseUrl }),
    }),
    [formId, height, formTitle, baseUrl]
  );

  const activeCode = snippets[activeTab];

  const handleCopy = useCallback(() => {
    if (!activeCode) return;
    navigator.clipboard.writeText(activeCode);
    posthog.capture("embed_code_copied", { framework: activeTab });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [activeCode, activeTab]);

  return (
    <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#0D0F10] overflow-hidden shadow-2xl text-left">
      {/* Framework Selector & Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-sumi-border bg-sumi-surface flex-wrap gap-2">
        <div className="flex items-center gap-1.5 bg-[#22272B] p-1 rounded-xl border border-[rgba(241,239,234,0.08)]">
          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => setActiveTab("html")}
            className={`h-7 px-3 text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "html" ? "bg-[#1A1E21] text-[#F1EFEA] font-bold shadow-xs border border-[rgba(241,239,234,0.14)]" : "text-[#9A9D96] hover:text-[#F1EFEA]"
            }`}
          >
            <Code className="size-3.5" />
            <span>HTML Iframe</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => setActiveTab("react")}
            className={`h-7 px-3 text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "react" ? "bg-[#1A1E21] text-[#F1EFEA] font-bold shadow-xs border border-[rgba(241,239,234,0.14)]" : "text-[#9A9D96] hover:text-[#F1EFEA]"
            }`}
          >
            <FileCode className="size-3.5" />
            <span>React / Next.js</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => setActiveTab("webflow")}
            className={`h-7 px-3 text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "webflow" ? "bg-[#1A1E21] text-[#F1EFEA] font-bold shadow-xs border border-[rgba(241,239,234,0.14)]" : "text-[#9A9D96] hover:text-[#F1EFEA]"
            }`}
          >
            <Layers className="size-3.5" />
            <span>Webflow / Framer</span>
          </Button>
        </div>

        <Button
          size="sm"
          onClick={handleCopy}
          className="h-8 px-3.5 text-xs font-bold bg-[#F1EFEA] text-[#0D0F10] hover:bg-[#FFFFFF] rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600" />
              <span className="text-emerald-700 font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5 text-[#0D0F10]" />
              <span>Copy Code</span>
            </>
          )}
        </Button>
      </div>

      {/* Code Viewer */}
      <div className="p-4 font-mono text-xs text-[#F1EFEA]/90 overflow-x-auto whitespace-pre leading-relaxed select-all max-h-75 custom-scrollbar bg-[#0D0F10]">
        {activeCode}
      </div>
    </div>
  );
}
