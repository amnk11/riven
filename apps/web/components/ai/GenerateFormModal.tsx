"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  ArrowLeft,
  FileText,
  MessageSquare,
} from "lucide-react";
import { useGenerateForm, useCreateFormFromAI } from "~/hooks/api/ai";
import { toast } from "sonner";
import posthog from "posthog-js";

export interface AIChatbotViewProps {
  onBack?: () => void;
}

export interface GenerateFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SUGGESTIONS = [
  { label: "Customer feedback", prompt: "Customer satisfaction survey with NPS and feedback.", mode: "conversational" as const },
  { label: "Job application", prompt: "Job application form with resume file upload.", mode: "classic" as const },
  { label: "Event registration", prompt: "Event registration form with ticket tiers.", mode: "classic" as const },
  { label: "Bug report", prompt: "Software bug report form with screenshot upload.", mode: "classic" as const },
];

type ViewState = "idle" | "generating" | "error";

export function AIChatbotView({ onBack }: AIChatbotViewProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<"classic" | "conversational">("classic");
  const [viewState, setViewState] = useState<ViewState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const { generateFormAsync } = useGenerateForm();
  const { createFormFromAIAsync } = useCreateFormFromAI();

  useEffect(() => {
    const timer = setTimeout(() => textareaRef.current?.focus(), 150);
    return () => clearTimeout(timer);
  }, []);

  // Auto-resize textarea
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 192)}px`;
  };

  const handleSubmit = async (customPrompt?: string, customMode?: "classic" | "conversational") => {
    const text = (customPrompt || prompt).trim();
    if (!text || viewState === "generating") return;

    const selectedMode = customMode || mode;
    setViewState("generating");
    setErrorMessage("");

    try {
      posthog.capture("ai_form_generation_started", {
        prompt_length: text.length,
        presentation_mode: selectedMode,
      });

      const genResult = await generateFormAsync({
        prompt: text,
        presentationMode: selectedMode,
        requestId: crypto.randomUUID(),
      });

      if (!genResult?.form) throw new Error("No form structure returned.");

      const created = await createFormFromAIAsync({
        title: genResult.form.title,
        description: genResult.form.description ?? null,
        presentationMode: selectedMode,
        theme: null,
        fields: genResult.form.fields.map((f) => ({
          label: f.label,
          type: f.type,
          description: f.description ?? null,
          placeholder: f.placeholder ?? null,
          options: f.options ?? null,
          isRequired: f.isRequired ?? false,
        })),
      });

      posthog.capture("form_created", {
        creation_method: "ai",
        form_id: created.id,
        field_count: genResult.form.fields.length,
      });

      router.push(`/dashboard/forms/${created.id}`);
    } catch (err: unknown) {
      console.error("AI Generation Error:", err);
      const msg = err instanceof Error ? err.message : "Something went wrong. Try again.";
      setErrorMessage(msg);
      setViewState("error");
      toast.error(msg);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // ── Generating State ────────────────────────────────────────
  if (viewState === "generating") {
    return (
      <div className="flex-1 flex flex-col h-full w-full bg-background text-foreground overflow-hidden relative">
        {/* Minimal back button */}
        {onBack && (
          <div className="absolute top-5 left-5 z-10">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="size-4" />
            </button>
          </div>
        )}

        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6">
          {/* Cinnabar pulse dot */}
          <div className="relative flex items-center justify-center">
            <span className="size-2.5 rounded-full bg-studio-brand animate-pulse" />
            <span className="absolute size-6 rounded-full bg-studio-brand/20 animate-ping" />
          </div>
          <p className="text-sm text-muted-foreground font-medium tracking-tight">
            Building your form…
          </p>
        </div>
      </div>
    );
  }

  // ── Idle / Error State — Creation Surface ───────────────────
  return (
    <div className="flex-1 flex flex-col h-full w-full bg-background text-foreground overflow-hidden relative">
      {/* Back button */}
      {onBack && (
        <div className="absolute top-5 left-5 z-10">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="size-4" />
          </button>
        </div>
      )}

      {/* Centered creation surface */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12 sm:pb-16">
        <div className="w-full max-w-xl space-y-6">
          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Describe your form.
          </h1>

          {/* Hero input */}
          <div className="relative">
            <div className="rounded-lg border border-border bg-secondary transition-all duration-200 focus-within:border-input focus-within:ring-1 focus-within:ring-ring">
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={handleTextareaChange}
                onKeyDown={handleKeyDown}
                placeholder="A customer feedback survey with NPS rating and open-ended comments…"
                rows={3}
                aria-label="Describe the form you want to create"
                className="w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none resize-none px-4 pt-4 pb-14 sm:pb-12 min-h-30 max-h-48 leading-relaxed"
              />

              {/* Bottom bar inside the input */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                {/* Mode selector */}
                <div className="flex items-center gap-1 text-[12px] font-medium">
                  <button
                    type="button"
                    onClick={() => setMode("classic")}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${
                      mode === "classic"
                        ? "text-foreground bg-muted"
                        : "text-muted-foreground hover:text-muted-foreground"
                    }`}
                    aria-pressed={mode === "classic"}
                  >
                    <FileText className="size-3" />
                    <span>Classic</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("conversational")}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${
                      mode === "conversational"
                        ? "text-foreground bg-muted"
                        : "text-muted-foreground hover:text-muted-foreground"
                    }`}
                    aria-pressed={mode === "conversational"}
                  >
                    <MessageSquare className="size-3" />
                    <span>Conversational</span>
                  </button>
                </div>

                {/* Send button */}
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  disabled={!prompt.trim()}
                  aria-label="Generate form"
                  className="size-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center transition-all disabled:opacity-20 hover:opacity-90 shadow-xs"
                >
                  <ArrowUp className="size-4 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Error message */}
            {viewState === "error" && errorMessage && (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {errorMessage}
              </p>
            )}
          </div>

          {/* Suggestions */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[13px]" aria-label="Quick suggestions">
            {SUGGESTIONS.map((s, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-muted-foreground/40 select-none px-0.5" aria-hidden>·</span>}
                <button
                  type="button"
                  onClick={() => {
                    setPrompt(s.prompt);
                    setMode(s.mode);
                    handleSubmit(s.prompt, s.mode);
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-0.5"
                >
                  {s.label}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "~/components/ui/dialog";

export function GenerateFormModal({ open, onOpenChange }: GenerateFormModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="fixed inset-0 max-w-none! w-screen! h-dvh! rounded-none! p-0! border-none! bg-background text-foreground flex flex-col z-50 overflow-hidden"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>AI Form Generator</DialogTitle>
          <DialogDescription>
            Describe the form you want to create and AI will generate fields, validation rules, and layout automatically.
          </DialogDescription>
        </DialogHeader>
        <AIChatbotView onBack={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}