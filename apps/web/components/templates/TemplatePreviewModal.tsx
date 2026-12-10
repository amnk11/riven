"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Layers,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { type FormTemplate, VISUAL_TEMPLATES } from "~/lib/templates";
import {
  SketchCard,
  SketchButton,
  SketchAirplaneDoodle,
  SK,
} from "~/components/public-form/SketchPrimitives";
import { useCreateForm } from "~/hooks/api/form";
import posthog from "posthog-js";
import { toast } from "sonner";

interface TemplatePreviewModalProps {
  template: FormTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TemplatePreviewModal({
  template,
  open,
  onOpenChange,
}: TemplatePreviewModalProps) {
  const router = useRouter();
  const { createFormAsync } = useCreateForm();
  const [isCreating, setIsCreating] = useState(false);

  if (!template) return null;

  const { theme } = template;
  const templateId = theme.templateId || "modern-minimal";

  const handleUseTemplate = async () => {
    try {
      setIsCreating(true);
      const visualMeta = VISUAL_TEMPLATES.find((v) => v.id === template.theme.templateId);
      const presentationMode =
        visualMeta?.presentationMode ||
        (template.theme.templateId === "typeform-modern" || template.theme.templateId === "minimal-float"
          ? "conversational"
          : "classic");

      const created = await createFormAsync({
        title: template.name,
        description: template.description,
        presentationMode,
        theme,
        initialFields: template.fields,
      });

      posthog.capture("form_created_from_template", { template_id: template.id });
      toast.success("Form created from template!");
      onOpenChange(false);
      if (created?.id) {
        router.push(`/dashboard/forms/${created.id}`);
      }
    } catch (err: unknown) {
      console.error("Failed to create form from template:", err);
      // If unauthenticated, gracefully redirect to signup with return URL
      const errObj = err as { message?: string; data?: { code?: string } } | null;
      if (errObj?.message?.includes("UNAUTHORIZED") || errObj?.data?.code === "UNAUTHORIZED") {
        toast.info("Please sign up or log in to use this template.");
        router.push(`/signup?redirect=/dashboard/templates&useTemplate=${template.id}`);
        return;
      }
      toast.error(errObj?.message || "Failed to create form from template. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#131618] border-[rgba(241,239,234,0.12)] border-t-[rgba(241,239,234,0.2)] text-[#F1EFEA] backdrop-blur-2xl w-full max-w-full sm:max-w-3xl h-dvh sm:h-auto sm:max-h-[92vh] p-0 sm:p-7 rounded-none sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col z-50">
        {/* Mobile Full-Screen Header */}
        <div className="sm:hidden flex items-center justify-between p-4 border-b border-[rgba(241,239,234,0.07)] bg-[#131618] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="size-8 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] cursor-pointer"
            >
              <ArrowLeft className="size-4" />
              <span className="sr-only">Close Preview</span>
            </Button>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#F1EFEA] truncate">{template.name}</h2>
              <span className="text-[10px] text-[#9A9D96] font-mono">{template.category} • {template.fields.length} fields</span>
            </div>
          </div>

          <Badge variant="outline" className="text-[10px] font-mono border-[rgba(241,239,234,0.08)] text-[#9A9D96] bg-[#22272B] shrink-0">
            {template.estimatedTime}
          </Badge>
        </div>

        {/* Desktop Header */}
        <DialogHeader className="hidden sm:flex space-y-1.5 text-left shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[11px] font-semibold text-[#F1EFEA]">
              <span className="size-1.5 rounded-full bg-[#D83A1E]" />
              <span className="capitalize">{template.theme.name || template.category}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#9A9D96] font-mono">
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" />
                {template.estimatedTime}
              </span>
              <span className="flex items-center gap-1">
                <Layers className="size-3.5" />
                {template.fields.length} questions
              </span>
            </div>
          </div>

          <DialogTitle className="text-xl md:text-2xl font-bold tracking-tight text-[#F1EFEA]">
            {template.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#9A9D96] leading-relaxed">
            {template.description}
          </DialogDescription>
        </DialogHeader>

        {/* ── Theme-Specific Authentic Live Preview ── */}
        <div className="flex-1 overflow-y-auto sm:my-3 rounded-none sm:rounded-2xl border-y sm:border border-white/10 transition-all duration-300 relative shadow-inner pb-32 sm:pb-6">
          
          {/* A. SKETCHBOOK HAND-DRAWN PREVIEW */}
          {templateId === "sketch" && (
            <div
              className="p-5 sm:p-8 min-h-full bg-[#F9F6F0] text-[#1C1917] relative flex flex-col items-center"
              style={{ fontFamily: SK.uiFont }}
            >
              {/* Paper Card */}
              <SketchCard
                surfaceBg="#FDFBF7"
                borderColor="#24201D"
                className="p-6 sm:p-8 space-y-6"
              >
                {/* Header matching reference */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#24201D]/15">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#57534E]">
                      {template.category}
                    </span>
                    <h3
                      className="text-2xl font-bold text-[#1C1917] mt-0.5"
                      style={{ fontFamily: "var(--font-patrick-hand), 'Patrick Hand', cursive" }}
                    >
                      {template.name}
                    </h3>
                    <p className="text-xs text-[#57534E] mt-1">{template.description}</p>
                  </div>
                  <SketchAirplaneDoodle className="mt-1 shrink-0" />
                </div>

                <div className="space-y-5">
                  {template.fields.map((field, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <label className="text-sm font-medium text-[#1C1917] block">
                        {idx + 1}. {field.label}
                        {field.isRequired && <span className="text-red-600 ml-1">*</span>}
                      </label>
                      {field.description && (
                        <p className="text-xs text-[#57534E]">{field.description}</p>
                      )}

                      {field.type === "RATING" ? (
                        <div className="flex gap-2 py-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <div
                              key={s}
                              className="size-8 rounded-lg border border-[#24201D] bg-[#FEF3C7] text-[#D97706] flex items-center justify-center text-sm shadow-[1px_1px_0px_#24201D]"
                            >
                              ★
                            </div>
                          ))}
                        </div>
                      ) : field.type === "SINGLE_SELECT" ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(field.options || ["Option 1", "Option 2"]).map((opt, i) => (
                            <span
                              key={i}
                              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[#24201D] bg-white text-[#1C1917]"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="w-full h-10 px-3 rounded-xl border border-[#24201D]/75 bg-white flex items-center text-xs sm:text-sm text-[#8C857B]">
                          {field.placeholder || "Write answer here..."}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="pt-2 flex justify-end">
                    <SketchButton className="w-full sm:w-auto">
                      Submit Response →
                    </SketchButton>
                  </div>
                </div>
              </SketchCard>
            </div>
          )}

          {/* B. NEO-BRUTALIST PREVIEW */}
          {templateId === "neo-brutalist" && (
            <div className="p-5 sm:p-8 min-h-full bg-[#F5F1E8] text-black font-sans relative flex flex-col items-center">
              {/* Dot Grid */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#000000_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />

              <div className="relative z-10 w-full max-w-xl p-6 sm:p-8 bg-white border-[3px] border-black shadow-[6px_6px_0px_0px_#000000] space-y-6">
                <div className="flex items-center justify-between border-b-[2.5px] border-black pb-4">
                  <span className="px-3 py-1 bg-[#FFDC58] border-[2px] border-black text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_#000000]">
                    {template.category}
                  </span>
                  <span className="text-xs font-mono font-black bg-black text-white px-2 py-1">
                    {template.estimatedTime}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-black uppercase tracking-tight text-black">{template.name}</h3>
                  <p className="text-xs font-medium text-zinc-700">{template.description}</p>
                </div>

                <div className="space-y-4 pt-2">
                  {template.fields.map((field, idx) => (
                    <div key={idx} className="p-4 border-[2.5px] border-black bg-[#F5F1E8] shadow-[3px_3px_0px_0px_#000000] space-y-2">
                      <label className="text-xs font-black uppercase tracking-tight text-black block">
                        {field.label}
                        {field.isRequired && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      {field.type === "SINGLE_SELECT" ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(field.options || ["Option 1", "Option 2"]).map((opt, i) => (
                            <span
                              key={i}
                              className="text-xs font-bold px-3 py-1 bg-white border-[2px] border-black shadow-[2px_2px_0px_#000000]"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      ) : field.type === "RATING" ? (
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <div key={s} className="size-8 bg-white border-[2px] border-black shadow-[2px_2px_0px_#000000] flex items-center justify-center font-black text-xs">
                              {s}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="w-full p-2.5 bg-white border-[2px] border-black text-xs font-mono text-zinc-600">
                          {field.placeholder || "Enter value..."}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="w-full py-3 text-center bg-[#FFDC58] text-black border-[2.5px] border-black shadow-[4px_4px_0px_0px_#000000] font-black uppercase text-sm tracking-wider cursor-pointer">
                    Submit Form →
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* C. DARK COMMAND / TERMINAL PREVIEW */}
          {templateId === "dark-command" && (
            <div className="p-5 sm:p-8 min-h-full bg-[#000000] text-[#F1EFEA] font-mono relative flex flex-col items-center">
              <div className="relative z-10 w-full max-w-xl rounded-2xl bg-[#0D0F10] border border-[#1E293B] shadow-2xl overflow-hidden flex flex-col">
                {/* Terminal Bar */}
                <div className="flex items-center justify-between px-4 py-3 bg-[#131618] border-b border-[#1E293B]">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-rose-500" />
                    <span className="size-2.5 rounded-full bg-amber-500" />
                    <span className="size-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs text-zinc-400 pl-2">bash - riven-cli (preview)</span>
                  </div>
                  <span className="text-[10px] text-[#05CE91] font-mono bg-[#1E293B] px-2 py-0.5 rounded">
                    SYS: ONLINE
                  </span>
                </div>

                <div className="p-6 space-y-6">
                  <div className="space-y-1 text-xs text-zinc-400 border-b border-[#1E293B] pb-4">
                    <div><span className="text-[#05CE91] font-bold">riven:~$</span> init {template.id}</div>
                    <div className="text-white font-bold text-sm pt-1">{template.name}</div>
                    <div>{template.description}</div>
                  </div>

                  <div className="space-y-4">
                    {template.fields.map((field, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="text-xs text-zinc-300 flex items-center gap-2">
                          <span className="text-[#05CE91] font-bold">[{idx + 1}/{template.fields.length}]</span>
                          <span className="font-semibold text-white">{field.label}</span>
                          {field.isRequired && <span className="text-rose-400">*</span>}
                        </div>
                        {field.description && (
                          <div className="text-[11px] text-zinc-500 pl-6">{field.description}</div>
                        )}
                        <div className="pl-6">
                          <div className="w-full p-2 rounded bg-[#000000] border border-[#1E293B] text-xs text-zinc-400 flex items-center gap-2">
                            <span className="text-[#05CE91]">&gt;</span>
                            <span>{field.placeholder || "awaiting_input..."}</span>
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="w-full py-2.5 text-center rounded bg-[#131618] text-[#05CE91] border border-[#05CE91]/50 text-xs font-bold font-mono tracking-wider shadow-md">
                      [ EXECUTE &amp; SUBMIT ↵ ]
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* D. MINIMAL FLOAT / AERIAL PREVIEW */}
          {templateId === "minimal-float" && (
            <div className="p-5 sm:p-8 min-h-full bg-[#F8FAFC] text-slate-900 font-sans relative flex flex-col items-center">
              {/* Soft Ethereal Glow */}
              <div className="pointer-events-none absolute top-10 right-10 size-64 rounded-full bg-white blur-3xl opacity-95" />
              <div className="pointer-events-none absolute bottom-10 left-10 size-64 rounded-full bg-slate-200/70 blur-3xl" />

              <div className="relative z-10 w-full max-w-xl p-6 sm:p-8 rounded-3xl bg-white/85 border border-slate-200/90 backdrop-blur-2xl shadow-xl space-y-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800">
                    <span className="size-1.5 rounded-full bg-slate-800" />
                    <span>{template.category}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {template.estimatedTime}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-bold tracking-tight text-slate-900">{template.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{template.description}</p>
                </div>

                <div className="space-y-4 pt-1">
                  {template.fields.map((field, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
                      <label className="text-xs font-medium text-slate-700 block">
                        {field.label}
                        {field.isRequired && <span className="text-rose-500 ml-1">*</span>}
                      </label>
                      <div className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-400">
                        {field.placeholder || "Enter details..."}
                      </div>
                    </div>
                  ))}

                  <div className="w-full py-3 text-center rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer">
                    Complete &amp; Submit
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* E. ENTERPRISE CORPORATE PREVIEW */}
          {templateId === "corporate" && (
            <div className="p-5 sm:p-8 min-h-full bg-[#FAFAFA] text-[#18181B] font-sans relative flex flex-col items-center">
              <div className="relative z-10 w-full max-w-xl p-6 sm:p-8 bg-white border border-[#D4D4D8] border-t-4 border-t-zinc-900 rounded-xl shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                    {template.category}
                  </span>
                  <span className="text-xs text-zinc-500 font-mono">
                    SEC 01   {template.fields.length} QUESTIONS
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-bold tracking-tight text-zinc-900">{template.name}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{template.description}</p>
                </div>

                <div className="space-y-4 pt-1">
                  {template.fields.map((field, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-zinc-200 bg-zinc-50/50 space-y-1.5">
                      <label className="text-xs font-bold text-zinc-800 block">
                        {field.label}
                        {field.isRequired && <span className="text-zinc-600 ml-1">*</span>}
                      </label>
                      {field.description && (
                        <p className="text-[11px] text-zinc-500">{field.description}</p>
                      )}
                      <div className="w-full px-3 py-2 rounded border border-zinc-200 bg-white text-xs text-zinc-500">
                        {field.placeholder || "Enter required information..."}
                      </div>
                    </div>
                  ))}

                  <div className="w-full py-3 text-center rounded-lg bg-zinc-900 text-white font-semibold text-xs tracking-wide shadow-xs cursor-pointer">
                    Save &amp; Submit Application
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* F. MODERN MINIMAL / TYPEFORM PREVIEW (DEFAULT) */}
          {(templateId === "modern-minimal" || templateId === "typeform-modern") && (
            <div className="p-5 sm:p-8 min-h-full bg-[#FAFAFA] text-[#18181B] font-sans relative flex flex-col items-center">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#E4E4E7_1px,transparent_1px)] [background-size:16px_16px]" />

              <div className="relative z-10 w-full max-w-xl p-6 sm:p-8 rounded-2xl bg-white border border-zinc-200 shadow-xl space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-700">
                    {template.category}
                  </span>
                  <span className="text-xs font-mono text-zinc-500">
                    {template.estimatedTime}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-extrabold tracking-tight text-zinc-900">{template.name}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{template.description}</p>
                </div>

                <div className="space-y-4 pt-1">
                  {template.fields.map((field, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
                      <label className="text-xs font-semibold text-zinc-900 block">
                        {field.label}
                        {field.isRequired && <span className="text-[#D83A1E] ml-1">*</span>}
                      </label>
                      <div className="w-full px-3 py-2 rounded-lg bg-white border border-zinc-200 text-xs text-zinc-600">
                        {field.placeholder || "Type your answer..."}
                      </div>
                    </div>
                  ))}

                  <div className="w-full py-3 text-center rounded-xl bg-[#18181B] text-white font-bold text-xs tracking-wide shadow-md">
                    Submit Response
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Mobile Bottom CTA Bar */}
        <div className="sm:hidden p-4 border-t border-[rgba(241,239,234,0.08)] bg-[#131618] backdrop-blur-xl shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button
            size="lg"
            disabled={isCreating}
            onClick={handleUseTemplate}
            className="w-full h-12 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-sm hover:bg-[#FFFFFF] shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isCreating ? <Loader2 className="size-4 animate-spin" /> : null}
            <span>{isCreating ? "Creating Form..." : "Use This Template"}</span>
            {!isCreating && <ArrowRight className="size-4" />}
          </Button>
        </div>

        {/* Desktop Actions Footer */}
        <div className="hidden sm:flex items-center justify-between gap-3 pt-3 shrink-0 border-t border-[rgba(241,239,234,0.08)]">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isCreating}
            className="border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] text-xs font-medium cursor-pointer"
          >
            Close Preview
          </Button>

          <Button
            size="sm"
            disabled={isCreating}
            onClick={handleUseTemplate}
            className="bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs hover:bg-[#FFFFFF] shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isCreating ? <Loader2 className="size-3.5 animate-spin" /> : null}
            <span>{isCreating ? "Creating Form..." : "Use Template"}</span>
            {!isCreating && <ArrowRight className="size-3.5" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
