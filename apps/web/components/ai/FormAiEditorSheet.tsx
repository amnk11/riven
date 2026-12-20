"use client";

import React, { useState } from "react";
import {
  Loader2,
  Check,
  RotateCcw,
  ArrowUp,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "~/components/ui/sheet";
import { Button } from "~/components/ui/button";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "~/components/ui/message-scroller";
import { useEditForm, useApplyEdit, useUndoEdit } from "~/hooks/api/ai";
import { toast } from "sonner";
import posthog from "posthog-js";

interface FormAiEditorSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formId: string;
  formTitle: string;
}

export interface FormEditDiffVisibilityRule {
  id?: string | null;
  sourceFieldKey?: string | null;
  sourceFieldId?: string | null;
  operator?: string;
  value?: string | null;
}

export interface FormEditDiffAddedField {
  label: string;
  type: string;
  description?: string | null;
  placeholder?: string | null;
  options?: string[] | null;
  isRequired?: boolean | null;
  visibilityRules?: FormEditDiffVisibilityRule[] | null;
  visibilityLogicOperator?: "AND" | "OR" | null;
}

export interface FormEditDiffModifiedField {
  key?: string | null;
  label?: string | null;
  type?: string | null;
  description?: string | null;
  placeholder?: string | null;
  options?: string[] | null;
  isRequired?: boolean | null;
  visibilityRules?: FormEditDiffVisibilityRule[] | null;
  visibilityLogicOperator?: "AND" | "OR" | null;
}

export interface FormEditDiff {
  summary: string;
  actions?: string[] | null;
  addedFields?: FormEditDiffAddedField[] | null;
  removedFieldKeys?: string[] | null;
  modifiedFields?: FormEditDiffModifiedField[] | null;
  titleUpdate?: string | null;
  descriptionUpdate?: string | null;
  presentationModeUpdate?: "classic" | "conversational" | null;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content?: string;
  diff?: FormEditDiff;
  usage?: {
    model: string;
    totalTokens: number;
    latencyMs: number;
  };
  applied?: boolean;
}

const SAMPLE_EDITS = [
  "Add a phone number field",
  "Make all fields required",
  "Add a 1-10 rating scale",
  "Add a company size dropdown",
];

export function FormAiEditorSheet({
  open,
  onOpenChange,
  formId,
  formTitle,
}: FormAiEditorSheetProps) {
  const [instruction, setInstruction] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasSnapshotToUndo, setHasSnapshotToUndo] = useState(false);

  const { editFormAsync, isPending: isEditing } = useEditForm();
  const { applyEditAsync, isPending: isApplying } = useApplyEdit();
  const { undoEditAsync, isPending: isUndoing } = useUndoEdit();

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || instruction).trim();
    if (!text || isEditing) return;

    const userMessageId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMessageId,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInstruction("");

    try {
      posthog.capture("ai_form_edit_requested", { formId, instruction: text });

      const res = await editFormAsync({
        formId,
        instruction: text,
        requestId: crypto.randomUUID(),
      });

      const assistantMsgId = `assistant-${Date.now()}`;
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: "assistant",
        diff: res.diff as FormEditDiff,
        usage: {
          model: res.usage.model,
          totalTokens: res.usage.totalTokens,
          latencyMs: res.latencyMs,
        },
        applied: false,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      console.error("Failed to edit form with AI:", err);
      toast.error(err instanceof Error ? err.message : "Failed to generate edit suggestion.");
    }
  };

  const handleApply = async (messageId: string, diff?: FormEditDiff) => {
    if (!diff) return;
    try {
      await applyEditAsync({ formId, diff });

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, applied: true } : m))
      );
      setHasSnapshotToUndo(true);
      toast.success("Changes applied.");
      posthog.capture("ai_form_edit_applied", { formId });
    } catch (err: unknown) {
      console.error("Failed to apply AI edit:", err);
      toast.error(err instanceof Error ? err.message : "Failed to apply changes.");
    }
  };

  const handleUndo = async () => {
    try {
      await undoEditAsync({ formId });
      setHasSnapshotToUndo(false);
      toast.success("Reverted to previous version.");
      posthog.capture("ai_form_edit_undone", { formId });
    } catch (err: unknown) {
      console.error("Failed to undo AI edit:", err);
      toast.error(err instanceof Error ? err.message : "Failed to restore previous version.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md md:max-w-lg p-0 flex flex-col bg-background border-l border-border text-foreground focus:outline-none"
      >
        {/* Header */}
        <SheetHeader className="pl-5 pr-14 py-4 border-b border-border shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col text-left min-w-0 flex-1">
              <SheetTitle className="text-sm font-semibold text-foreground tracking-tight leading-none truncate">
                Edit form
              </SheetTitle>
              <SheetDescription className="text-[11px] text-muted-foreground truncate max-w-45 sm:max-w-55 mt-1">
                {formTitle}
              </SheetDescription>
            </div>

            {hasSnapshotToUndo && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleUndo}
                disabled={isUndoing}
                className="h-7 text-[11px] bg-muted border-border text-muted-foreground hover:bg-accent hover:text-foreground gap-1.5 px-2.5 rounded-lg transition-colors shrink-0"
              >
                {isUndoing ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <RotateCcw className="size-3" />
                )}
                <span>Undo</span>
              </Button>
            )}
          </div>
        </SheetHeader>

        {/* Message area */}
        <div className="flex-1 min-h-0 relative">
          <MessageScrollerProvider autoScroll threshold={40}>
            <MessageScroller className="h-full">
              <MessageScrollerViewport className="p-5">
                <MessageScrollerContent className="space-y-5 p-0">

                  {/* Empty state — just suggestion chips */}
                  {messages.length === 0 && (
                    <MessageScrollerItem messageId="welcome" scrollAnchor className="pt-1 pb-4">
                      <div className="flex flex-wrap gap-2">
                        {SAMPLE_EDITS.map((sample, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSend(sample)}
                            disabled={isEditing}
                            className="text-left text-[13px] px-3 py-1.5 rounded-xl border border-border bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-40"
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    </MessageScrollerItem>
                  )}

                  {/* Message history */}
                  {messages.map((msg) => (
                    <MessageScrollerItem
                      key={msg.id}
                      messageId={msg.id}
                      scrollAnchor={msg.role === "user"}
                      className="space-y-2"
                    >
                      {msg.role === "user" ? (
                        /* User instruction — right-aligned, no bubble */
                        <div className="flex justify-end">
                          <p className="text-[14px] text-foreground leading-relaxed max-w-[85%] text-right">
                            {msg.content}
                          </p>
                        </div>
                      ) : (
                        /* Diff card */
                        <div className="space-y-3 max-w-[95%]">
                          <div className="rounded-lg border border-border bg-card p-4 space-y-4">

                            {/* Summary */}
                            <p className="text-[13px] font-medium text-foreground">
                              {msg.diff?.summary || "Suggested changes"}
                            </p>

                            {/* Added Fields */}
                            {msg.diff?.addedFields && msg.diff.addedFields.length > 0 && (
                              <div className="space-y-2 border-l-2 border-emerald-500/40 pl-3">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400/80 block">
                                  + Added ({msg.diff.addedFields.length})
                                </span>
                                {msg.diff.addedFields.map((added, aIdx: number) => (
                                  <div key={aIdx} className="space-y-0.5">
                                    <div className="text-[13px] text-muted-foreground flex items-center justify-between gap-2">
                                      <span className="truncate">{added.label}</span>
                                      <span className="text-[10px] font-mono text-muted-foreground shrink-0 border border-border px-1.5 rounded bg-muted">
                                        {added.type}
                                      </span>
                                    </div>
                                    {added.visibilityRules && added.visibilityRules.length > 0 && (
                                      <p className="text-[11px] text-blue-700 dark:text-blue-400/80 font-mono">
                                        Logic: {added.visibilityRules.length} rule{added.visibilityRules.length > 1 ? "s" : ""}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Modified Fields */}
                            {msg.diff?.modifiedFields && msg.diff.modifiedFields.length > 0 && (
                              <div className="space-y-2 border-l-2 border-amber-500/40 pl-3">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 dark:text-amber-400/80 block">
                                  ~ Modified ({msg.diff.modifiedFields.length})
                                </span>
                                {msg.diff.modifiedFields.map((mod, mIdx: number) => (
                                  <div key={mIdx} className="space-y-0.5">
                                    <div className="text-[13px] text-muted-foreground flex items-center justify-between gap-2">
                                      <span className="truncate">{mod.label || mod.key}</span>
                                      {mod.isRequired !== undefined && (
                                        <span className="text-[10px] text-amber-700 dark:text-amber-400/70 font-mono shrink-0">
                                          {mod.isRequired ? "Required" : "Optional"}
                                        </span>
                                      )}
                                    </div>
                                    {mod.visibilityRules && mod.visibilityRules.length > 0 && (
                                      <p className="text-[11px] text-blue-700 dark:text-blue-400/80 font-mono">
                                        Logic: {mod.visibilityRules.length} rule{mod.visibilityRules.length > 1 ? "s" : ""}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Removed Fields */}
                            {msg.diff?.removedFieldKeys && msg.diff.removedFieldKeys.length > 0 && (
                              <div className="space-y-1.5 border-l-2 border-red-500/40 pl-3">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-red-700 dark:text-red-400/80 block">
                                  − Removed ({msg.diff.removedFieldKeys.length})
                                </span>
                                {msg.diff.removedFieldKeys.map((key: string, rIdx: number) => (
                                  <p key={rIdx} className="text-[13px] text-muted-foreground line-through truncate">
                                    {key}
                                  </p>
                                ))}
                              </div>
                            )}

                            {/* Apply button */}
                            <div className="pt-2 border-t border-border">
                              {msg.applied ? (
                                <div className="flex items-center gap-2 text-[13px] text-emerald-700 dark:text-emerald-400 font-medium py-1">
                                  <Check className="size-3.5" />
                                  <span>Applied</span>
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => handleApply(msg.id, msg.diff)}
                                  disabled={isApplying}
                                  className="w-full h-9 text-[13px] bg-primary hover:opacity-90 text-primary-foreground font-medium gap-2 rounded-xl transition-all"
                                >
                                  {isApplying ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <Check className="size-3.5" />
                                  )}
                                  <span>Apply changes</span>
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </MessageScrollerItem>
                  ))}

                  {/* Loading state */}
                  {isEditing && (
                    <MessageScrollerItem messageId="loading-turn" scrollAnchor className="py-2">
                      <div className="flex items-center gap-3 text-[13px] text-muted-foreground pl-1">
                        <Loader2 className="size-3.5 animate-spin text-studio-brand" />
                        <span>Analyzing…</span>
                      </div>
                    </MessageScrollerItem>
                  )}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton className="absolute bottom-6 right-6 size-8 rounded-full border border-border bg-secondary text-foreground shadow-sm hover:bg-accent" />
            </MessageScroller>
          </MessageScrollerProvider>
        </div>

        {/* Input area */}
        <div className="p-4 sm:p-5 bg-background border-t border-border shrink-0">
          <div className="flex items-end gap-2 rounded-lg bg-secondary border border-border p-2 pl-4 focus-within:border-input transition-all">
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isEditing}
              placeholder="Describe what to change…"
              rows={1}
              aria-label="Edit instruction"
              className="flex-1 max-h-32 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none resize-none py-2 scrollbar-none"
            />

            <div className="shrink-0 pb-0.5 pr-0.5">
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!instruction.trim() || isEditing}
                aria-label="Send edit instruction"
                className="size-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center transition-all disabled:opacity-20 hover:opacity-90 shadow-xs"
              >
                {isEditing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowUp className="size-4 stroke-[2.5]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}