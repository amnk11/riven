"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
  Info,
  Code2,
  Sliders,
  CheckCircle2,
  Lock,
  Globe,
  Terminal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { EmbedCodeBlock } from "~/components/embed/EmbedCodeBlock";
import { useGetOwnerForm } from "~/hooks/api/form";
import { getAppBaseUrl } from "~/lib/embed/iframe";
import { MobilePageHeader } from "~/components/layout/MobilePageHeader";

export interface EmbedPageClientProps {
  formId: string;
}

type MobileTab = "code" | "preview" | "events";

const EVENT_CONTRACTS = [
  {
    name: "RIVEN_READY",
    desc: "Fires when the iframe completes initial render and styling setup.",
    payload: '{ type: "RIVEN_READY", formId: string }',
  },
  {
    name: "RIVEN_RESIZE",
    desc: "Fires when form content height changes dynamically.",
    payload: '{ type: "RIVEN_RESIZE", height: number }',
  },
  {
    name: "RIVEN_SUBMIT",
    desc: "Fires when a respondent successfully submits the form.",
    payload: '{ type: "RIVEN_SUBMIT", formId: string, submissionId: string, values: object }',
  },
  {
    name: "RIVEN_ERROR",
    desc: "Fires on validation failure or network error.",
    payload: '{ type: "RIVEN_ERROR", message: string }',
  },
  {
    name: "RIVEN_PAGE_CHANGE",
    desc: "Fires when transitioning between steps in conversational mode.",
    payload: '{ type: "RIVEN_PAGE_CHANGE", stepIndex: number, totalSteps: number }',
  },
];

export function EmbedPageClient({ formId }: EmbedPageClientProps) {
  const { form, isLoading } = useGetOwnerForm(formId);

  const [height, setHeight] = useState<number>(700);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [mobileTab, setMobileTab] = useState<MobileTab>("code");
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({
    RIVEN_READY: false,
    RIVEN_SUBMIT: true,
  });

  const baseUrl = useMemo(() => getAppBaseUrl(), []);

  const publicFormUrl = useMemo(
    () => (baseUrl ? `${baseUrl}/form/${formId}` : `/form/${formId}`),
    [baseUrl, formId]
  );

  // Same-origin preview URL for stable rendering inside dashboard
  const previewUrl = `/form/${formId}?embed=true`;

  const previewWidthClass =
    previewDevice === "mobile"
      ? "max-w-[375px]"
      : previewDevice === "tablet"
      ? "max-w-[640px]"
      : "w-full";

  const iframeHeight = Math.min(height, 650);

  // Stable iframe element memoization to prevent unmounting/recreation on state updates
  const iframeElement = useMemo(
    () => form?.isPublished ? (
      <iframe
        src={previewUrl}
        title={`${form?.title || "Form"} Preview`}
        className="w-full rounded-xl border border-border shadow-md bg-card"
        style={{ height: `${iframeHeight}px`, border: 0 }}
        loading="lazy"
      />
    ) : (
      <div className="m-auto flex min-h-64 max-w-sm flex-col items-center justify-center gap-3 px-6 text-center">
        <Monitor className="size-6 text-studio-brand" />
        <h3 className="text-lg font-semibold">Preview your draft in the builder</h3>
        <p className="text-sm text-muted-foreground">Publish your form to activate the embed and see it here.</p>
        <Button asChild><Link href={`/dashboard/forms/${formId}`}>Open builder</Link></Button>
      </div>
    ),
    [previewUrl, form?.title, form?.isPublished, formId, iframeHeight]
  );

  const toggleEventExpand = (name: string) => {
    setExpandedEvents((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-thin scrollbar-thumb-[#22272B] relative">
      {/* Standardized Mobile Page Header */}
      <MobilePageHeader
        title="Embed Hub"
        subtitle={form?.title || "Form Integration"}
        parentContext={{
          label: "Builder",
          href: `/dashboard/forms/${formId}`,
        }}
        badge={
          form && (
            <Badge
              variant={form.isPublished ? "default" : "secondary"}
              className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${
                form.isPublished
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-muted text-muted-foreground border border-border"
              }`}
            >
              {form.isPublished ? "Live" : "Draft"}
            </Badge>
          )
        }
        actions={form?.isPublished && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-8 px-2.5 rounded-xl border-border bg-muted text-foreground text-xs cursor-pointer"
          >
            <a href={publicFormUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5 mr-1 text-muted-foreground" />
              <span>Public</span>
            </a>
          </Button>
        )}
      />

      {/* Desktop Navigation & Header */}
      <div className="hidden lg:block relative z-10 space-y-4 border-b border-border pb-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 rounded-xl border border-border bg-card text-foreground hover:bg-secondary text-xs cursor-pointer"
            asChild
          >
            <Link href={`/dashboard/forms/${formId}`}>
              <ArrowLeft className="size-3.5 mr-1.5 text-muted-foreground" />
              <span>Back to Builder</span>
            </Link>
          </Button>

          <div className="h-4 w-px bg-border" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card text-xs text-foreground backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-studio-brand" />
            <span>Form Embedding &amp; Developer Hub</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <span>{isLoading ? "Loading Form..." : form?.title || "Form Embedding"}</span>
              {form && (
                <Badge
                  variant={form.isPublished ? "default" : "secondary"}
                  className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    form.isPublished
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : "bg-muted text-muted-foreground border border-border"
                  }`}
                >
                  {form.isPublished ? "Published" : "Draft"}
                </Badge>
              )}
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground max-w-2xl">
              Configure iframe embeds, copy integration code for your stack, and preview how your form renders across all screen sizes.
            </p>
          </div>

          {form?.isPublished && <Button
            variant="outline"
            size="sm"
            asChild
            className="h-9 px-4 rounded-xl border-border bg-card text-foreground hover:bg-secondary hover:text-foreground text-xs shrink-0 self-start md:self-auto cursor-pointer"
          >
            <a href={publicFormUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5 mr-1.5 text-muted-foreground" />
              <span>Open Public Form</span>
            </a>
          </Button>}
        </div>
      </div>

      {/* Mobile Segmented Control Navigation Tabs */}
      <div className="lg:hidden relative z-10 flex items-center p-1 rounded-xl bg-card border border-border w-full">
        {(["code", "preview", "events"] as const).map((tab) => {
          const active = mobileTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setMobileTab(tab)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all capitalize cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "code" ? "Embed Code" : tab === "preview" ? "Live Preview" : "Event Contract"}
            </button>
          );
        })}
      </div>

      {/* MOBILE CONTENT VIEW: Render based on active tab */}
      <div className="lg:hidden relative z-10 space-y-6">
        {mobileTab === "code" && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Code2 className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">Embed Code Snippet</h2>
              </div>
              <EmbedCodeBlock formId={formId} formTitle={form?.title} height={height} />
            </div>

            <div className="p-4 rounded-lg border border-border bg-card space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="size-4 text-muted-foreground" />
                  <h3 className="text-xs font-semibold text-foreground">Embed Settings</h3>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono">Custom height</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="text-xs font-semibold text-foreground">Iframe Height (px)</Label>
                  <p className="text-[11px] text-muted-foreground">Auto-resizes when embedded</p>
                </div>
                <Input
                  type="number" aria-label="Embed height in pixels"
                  min={300}
                  max={2000}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value) || 700)}
                  className="w-24 h-8 text-xs text-center font-mono bg-secondary border-border text-foreground rounded-xl"
                />
              </div>

              <div className="p-3 rounded-xl border border-border bg-secondary flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Globe className="size-3.5 text-muted-foreground" />
                  <span className="text-foreground">Frame Protection</span>
                </div>
                <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10">
                  Active
                </Badge>
              </div>
            </div>
          </div>
        )}

        {mobileTab === "preview" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Monitor className="size-4 text-muted-foreground" />
                <h2 className="text-xs font-semibold text-foreground">Live Viewport</h2>
              </div>

              <div className="flex items-center gap-1 bg-card p-1 rounded-xl border border-border">
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`h-7 px-2.5 text-xs rounded-lg cursor-pointer ${
                    previewDevice === "mobile" ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground"
                  }`}
                >
                  <Smartphone className="size-3.5 mr-1" />
                  <span>Mobile</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`h-7 px-2.5 text-xs rounded-lg cursor-pointer ${
                    previewDevice === "desktop" ? "bg-primary text-primary-foreground font-bold" : "text-muted-foreground"
                  }`}
                >
                  <Monitor className="size-3.5 mr-1" />
                  <span>Desktop</span>
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background shadow-sm overflow-hidden">
              <div className="p-3 bg-background flex justify-center items-start min-h-110">
                <div className={`w-full ${previewWidthClass} transition-[max-width] duration-300 ease-out flex justify-center items-start`}>
                  {iframeElement}
                </div>
              </div>
            </div>

            {form?.isPublished && (<div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <span>Interactive preview mode</span>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <span>Raw URL</span>
                <ExternalLink className="size-3" />
              </a>
            </div>)}
          </div>
        )}

        {mobileTab === "events" && (
          <div className="space-y-4 text-left">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">postMessage Event API</h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Listen for iframe message events on window.parent to sync state with your host application.
              </p>
            </div>

            <div className="space-y-2.5">
              {EVENT_CONTRACTS.map((evt) => {
                const isExpanded = expandedEvents[evt.name];
                return (
                  <div
                    key={evt.name}
                    className="rounded-xl border border-border bg-card overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => toggleEventExpand(evt.name)}
                      className="w-full p-3.5 flex items-center justify-between gap-2 text-left active:bg-secondary cursor-pointer"
                    >
                      <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">{evt.name}</span>
                      {isExpanded ? <ChevronUp className="size-3.5 text-muted-foreground" /> : <ChevronDown className="size-3.5 text-muted-foreground" />}
                    </button>

                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 pt-1 space-y-2 border-t border-border text-xs font-sans">
                        <p className="text-muted-foreground leading-relaxed">{evt.desc}</p>
                        <div className="p-2.5 rounded-lg bg-background border border-border font-mono text-[11px] text-foreground overflow-x-auto">
                          {evt.payload}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* DESKTOP 2-COLUMN SPLIT LAYOUT */}
      <div className="hidden lg:grid relative z-10 grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Code Snippets, Controls & Documentation */}
        <div className="col-span-6 space-y-6">
          {/* 1. Code Snippet Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">Embed Code Snippet</h2>
              </div>
              <span className="text-[11px] text-muted-foreground font-mono">HTML / JSX / Webflow</span>
            </div>
            <EmbedCodeBlock formId={formId} formTitle={form?.title} height={height} />
          </div>

          {/* 2. Configuration Settings Card */}
          <div className="p-5 rounded-lg border border-border bg-card backdrop-blur-xl space-y-5 text-left">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-foreground">Embed Settings</h3>
              </div>
              <span className="text-[11px] text-muted-foreground">Live customization</span>
            </div>

            {/* Height Modifier */}
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold text-foreground">Default Height (px)</Label>
                <p className="text-[11px] text-muted-foreground">Iframe automatically resizes height when embedded</p>
              </div>
              <Input
                type="number" aria-label="Embed height in pixels"
                min={300}
                max={2000}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value) || 700)}
                className="w-24 h-8.5 text-xs text-center font-mono bg-secondary border-border text-foreground rounded-xl focus-visible:border-input focus-visible:ring-0"
              />
            </div>

            <div className="pt-2 border-t border-border grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-border bg-secondary space-y-1">
                <div className="flex items-center gap-1.5 text-foreground font-medium">
                  <Lock className="size-3.5 text-muted-foreground" />
                  <span>Domain Restrictions</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Configured via CSP frame-ancestors headers in environment</p>
              </div>

              <div className="p-3 rounded-xl border border-border bg-secondary space-y-1">
                <div className="flex items-center gap-1.5 text-foreground font-medium">
                  <Globe className="size-3.5 text-muted-foreground" />
                  <span>Security Status</span>
                </div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="size-3" />
                  <span>Production Frame Protection Enabled</span>
                </p>
              </div>
            </div>
          </div>

          {/* 3. Developer Integration Guide & Event API Sitemap */}
          <div className="p-5 rounded-lg border border-border bg-card backdrop-blur-xl space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-foreground">SDK &amp; postMessage Event Contract</h3>
              </div>
              <span className="text-[11px] font-mono text-muted-foreground">window.postMessage</span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              When embedded, the Riven iframe dispatches cross-origin postMessage events to `window.parent`. Listen to these events to trigger analytics, custom redirects, or auto-resizing on your site.
            </p>

            <div className="space-y-2 text-xs font-mono">
              {EVENT_CONTRACTS.map((evt) => (
                <div
                  key={evt.name}
                  className="p-2.5 rounded-xl border border-border bg-secondary flex items-center justify-between gap-3 text-[11px]"
                >
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">{evt.name}</span>
                  <span className="text-muted-foreground font-sans text-right">{evt.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Hero Live Preview Canvas */}
        <div className="col-span-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Monitor className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-foreground">Live Viewport Preview</h2>
            </div>

            {/* Device Switcher */}
            <div className="flex items-center gap-1 bg-card p-1 rounded-xl border border-border">
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`h-7.5 px-3 text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  previewDevice === "desktop"
                    ? "bg-muted text-foreground font-bold shadow-xs border border-input"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Desktop View (100%)"
              >
                <Monitor className="size-3.5" />
                <span>Desktop</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => setPreviewDevice("tablet")}
                className={`h-7.5 px-3 text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  previewDevice === "tablet"
                    ? "bg-muted text-foreground font-bold shadow-xs border border-input"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Tablet View (640px)"
              >
                <Tablet className="size-3.5" />
                <span>Tablet</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`h-7.5 px-3 text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  previewDevice === "mobile"
                    ? "bg-muted text-foreground font-bold shadow-xs border border-input"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Mobile View (375px)"
              >
                <Smartphone className="size-3.5" />
                <span>Mobile</span>
              </Button>
            </div>
          </div>

          {/* Browser Mockup Window */}
          <div className="rounded-lg border border-border bg-background shadow-md overflow-hidden text-left relative flex flex-col">
            <div className="px-4 py-2.5 bg-card border-b border-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-border" />
                <div className="size-2 rounded-full bg-border" />
                <div className="size-2 rounded-full bg-border" />
              </div>

              <div className="flex-1 max-w-sm mx-auto px-3 py-1 rounded-lg bg-background border border-border text-[11px] font-mono text-muted-foreground truncate text-center">
                {previewUrl}
              </div>

              <div className="text-[11px] font-mono text-muted-foreground">
                {previewDevice === "desktop" ? "100%" : previewDevice === "tablet" ? "640px" : "375px"}
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-background flex justify-center items-start min-h-120">
              <div className={`w-full ${previewWidthClass} transition-[max-width] duration-300 ease-out flex justify-center items-start`}>
                {iframeElement}
              </div>
            </div>
          </div>

          {form?.isPublished && (<div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
            <span className="flex items-center gap-1.5">
              <Info className="size-3.5 text-muted-foreground" />
              <span>Live preview</span>
            </span>
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>Open raw iframe URL</span>
              <ExternalLink className="size-3" />
            </a>
          </div>)}
        </div>
      </div>
    </div>
  );
}
