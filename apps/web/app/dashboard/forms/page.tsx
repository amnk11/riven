"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PencilIcon, Trash2Icon, Plus, Inbox, Search, PenLine, Share2, Loader2, Blocks } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Input } from "~/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "~/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { useListForms, useDeleteForm } from "~/hooks/api/form";
import { CreateFormModal } from "~/components/form-builder/CreateFormModal";
import { ShareModal } from "~/components/form-builder/ShareModal";
import { AIChatbotView } from "~/components/ai/GenerateFormModal";
import { DataState, TableSkeleton, CardListSkeleton } from "~/components/ui/data-state";
import posthog from "posthog-js";
import { toast } from "sonner";

function FormsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAiQuery = searchParams.get("view") === "ai";
  const [viewMode, setViewMode] = useState<"list" | "ai">(isAiQuery ? "ai" : "list");

  useEffect(() => {
    if (isAiQuery) {
      setViewMode("ai");
    }
  }, [isAiQuery]);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deletingForm, setDeletingForm] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [sharingForm, setSharingForm] = useState<{ id: string; title: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const { deleteFormAsync } = useDeleteForm();
  const { forms, isLoading, error: formsError, refetch } = useListForms();

  const filteredForms = useMemo(() => {
    if (!forms) return [];
    return forms.filter((f) => {
      const matchesSearch =
        f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && f.isPublished) ||
        (statusFilter === "draft" && !f.isPublished);
      return matchesSearch && matchesStatus;
    });
  }, [forms, searchQuery, statusFilter]);

  const handleBack = () => {
    setViewMode("list");
    if (isAiQuery) {
      router.replace("/dashboard/forms");
    }
  };

  if (viewMode === "ai" || isAiQuery) {
    return <AIChatbotView onBack={handleBack} />;
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#0D0F10] text-[#F1EFEA] p-4 md:p-8 space-y-6 scrollbar-thin scrollbar-thumb-neutral-800 relative">
      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sumi-border pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[rgba(241,239,234,0.08)] bg-sumi-surface text-xs text-[#F1EFEA] backdrop-blur-md mb-1">
            <span className="size-1.5 rounded-full bg-[#D83A1E]" />
            <span>Form Catalog</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#F1EFEA]">Forms</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setViewMode("ai")}
            variant="outline"
            className="h-10 sm:h-9 px-3.5 rounded-xl border-cinnabar/40 text-cinnabar hover:bg-cinnabar/10 hover:border-cinnabar/60 font-semibold text-xs transition-all duration-200 ease-out flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PenLine className="size-3.5" />
            <span>Describe a form</span>
          </Button>

          <Button
            onClick={() => setCreateModalOpen(true)}
            className="h-10 sm:h-9 px-4 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs transition-all duration-200 ease-out shadow-xs hover:bg-[#FFFFFF] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="size-4 text-[#0D0F10]" />
            <span>Create Form</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-text" />
          <Input
            type="text"
            placeholder="Search forms by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-sumi-surface border-[rgba(241,239,234,0.08)] text-[#F1EFEA] placeholder:text-slate-text text-xs h-9 rounded-xl focus-visible:border-[rgba(241,239,234,0.3)] focus-visible:ring-0"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl border border-[rgba(241,239,234,0.08)] bg-sumi-surface">
          {(["all", "published", "draft"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setStatusFilter(mode)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                statusFilter === mode
                  ? "bg-[#22272B] text-[#F1EFEA] border border-[rgba(241,239,234,0.12)] shadow-xs"
                  : "text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#1A1E21]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Forms Content Area with DataState */}
      <DataState
        isLoading={isLoading}
        error={formsError}
        onRetry={refetch}
        empty={!isLoading && !formsError && filteredForms.length === 0}
        emptyTitle={searchQuery || statusFilter !== "all" ? "No matching forms found" : "No forms created yet"}
        emptyDescription={
          searchQuery || statusFilter !== "all"
            ? "Try adjusting your search query or status filter to see other forms."
            : "Create your first form to begin collecting responses and generating insights."
        }
        emptyAction={
          !searchQuery && statusFilter === "all" ? (
            <Button
              onClick={() => setCreateModalOpen(true)}
              className="h-9 px-4 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs shadow-xs hover:bg-[#FFFFFF] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="size-4 text-[#0D0F10]" />
              <span>Create First Form</span>
            </Button>
          ) : undefined
        }
        loadingComponent={
          <>
            <CardListSkeleton count={4} className="md:hidden" />
            <TableSkeleton rows={5} cols={5} className="hidden md:block" />
          </>
        }
      >
        {/* Mobile card view */}
        <div className="relative z-10 md:hidden space-y-3">
          {filteredForms.map((form) => (
            <div
              key={form.id}
              onClick={() => router.push(`/dashboard/forms/${form.id}/submissions`)}
              className="block rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface p-4 transition-all active:bg-[#1A1E21] cursor-pointer space-y-3 shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold text-[#F1EFEA]">{form.title}</h2>
                  {form.description && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9A9D96]">
                      {form.description}
                    </p>
                  )}
                </div>
                <Badge
                  variant={form.isPublished ? "default" : "secondary"}
                  className={`shrink-0 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${
                    form.isPublished
                      ? "bg-[#F1EFEA] text-[#0D0F10] font-bold"
                      : "bg-[#22272B] text-[#9A9D96] border border-[rgba(241,239,234,0.08)]"
                  }`}
                >
                  {form.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs text-[#9A9D96] pt-1 border-t border-sumi-border font-mono">
                <span>{`${form.submissionCount ?? 0} response${(form.submissionCount ?? 0) === 1 ? "" : "s"}`}</span>
                <span className="text-[11px] text-slate-text">
                  {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : "—"}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 pt-2 border-t border-sumi-border">
                {form.isPublished && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 sm:h-8 px-2 sm:px-3 rounded-lg border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[11px] sm:text-xs text-[#F1EFEA] shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSharingForm({ id: form.id, title: form.title });
                    }}
                  >
                    <Share2 className="size-3 sm:size-3.5 mr-1 text-[#9A9D96]" />
                    <span>Share</span>
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 sm:h-8 px-2 sm:px-3 rounded-lg border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[11px] sm:text-xs text-[#F1EFEA] shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/dashboard/forms/${form.id}/submissions`);
                  }}
                >
                  <Inbox className="size-3 sm:size-3.5 mr-1 text-[#9A9D96]" />
                  <span>Submissions</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 sm:h-8 px-2 sm:px-3 rounded-lg border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[11px] sm:text-xs text-[#F1EFEA] shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/dashboard/forms/${form.id}/integrations`);
                  }}
                >
                  <Blocks className="size-3 sm:size-3.5 mr-1 text-[#9A9D96]" />
                  <span>Integrations</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 sm:h-8 px-2 sm:px-3 rounded-lg border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[11px] sm:text-xs text-[#F1EFEA] shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/dashboard/forms/${form.id}`);
                  }}
                >
                  <PencilIcon className="size-3 sm:size-3.5 mr-1 text-[#9A9D96]" />
                  <span>Edit</span>
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-lg text-slate-text hover:text-rose-400 hover:bg-rose-500/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingForm({ id: form.id, title: form.title });
                  }}
                >
                  <Trash2Icon className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="relative z-10 hidden md:block rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-xl overflow-x-auto">
          <Table>
            <TableHeader className="bg-[#1A1E21]/60">
              <TableRow className="border-sumi-border hover:bg-transparent">
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Title</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Status</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Description</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Created</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96] text-right w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredForms.map((form) => (
                <TableRow key={form.id} className="border-sumi-border hover:bg-[#1A1E21] text-xs transition-colors">
                  <TableCell className="font-semibold text-[#F1EFEA]">
                    <Link
                      href={`/dashboard/forms/${form.id}/submissions`}
                      className="hover:underline hover:text-white transition-colors"
                      title="View form submissions"
                    >
                      {form.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={form.isPublished ? "default" : "secondary"}
                      className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        form.isPublished
                          ? "bg-[#F1EFEA] text-[#0D0F10] font-bold shadow-xs"
                          : "bg-[#22272B] text-[#9A9D96] border border-[rgba(241,239,234,0.08)]"
                      }`}
                    >
                      {form.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[#9A9D96] max-w-xs truncate">{form.description ?? "—"}</TableCell>
                  <TableCell className="text-slate-text font-mono text-[11px]">
                    {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {form.isPublished && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-[#9A9D96] hover:text-[#F1EFEA] cursor-pointer"
                          title="Share form"
                          onClick={() => setSharingForm({ id: form.id, title: form.title })}
                        >
                          <Share2 className="size-3.5" />
                          <span className="sr-only">Share {form.title}</span>
                        </Button>
                      )}

                      <Button variant="ghost" size="icon" className="size-7 text-[#9A9D96] hover:text-[#F1EFEA] cursor-pointer" title="View Submissions" asChild>
                        <Link href={`/dashboard/forms/${form.id}/submissions`}>
                          <Inbox className="size-3.5" />
                          <span className="sr-only">Submissions for {form.title}</span>
                        </Link>
                      </Button>

                      <Button variant="ghost" size="icon" className="size-7 text-[#9A9D96] hover:text-[#F1EFEA] cursor-pointer" title="Manage Integrations" asChild>
                        <Link href={`/dashboard/forms/${form.id}/integrations`}>
                          <Blocks className="size-3.5" />
                          <span className="sr-only">Integrations for {form.title}</span>
                        </Link>
                      </Button>

                      <Button variant="ghost" size="icon" className="size-7 text-[#9A9D96] hover:text-[#F1EFEA] cursor-pointer" title="Edit form" asChild>
                        <Link href={`/dashboard/forms/${form.id}`}>
                          <PencilIcon className="size-3.5" />
                          <span className="sr-only">Edit {form.title}</span>
                        </Link>
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-slate-text hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        onClick={() => setDeletingForm({ id: form.id, title: form.title })}
                        title="Delete form"
                      >
                        <Trash2Icon className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DataState>

      {/* Create Form Modal */}
      <CreateFormModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSelectAI={() => setViewMode("ai")}
      />

      {/* Share Form Modal */}
      {sharingForm && (
        <ShareModal
          open={!!sharingForm}
          onOpenChange={(open) => !open && setSharingForm(null)}
          formId={sharingForm.id}
          formTitle={sharingForm.title}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingForm} onOpenChange={(open) => !isDeleting && !open && setDeletingForm(null)}>
        <DialogContent className="bg-[#1A1E21] border-[rgba(241,239,234,0.12)] text-[#F1EFEA] backdrop-blur-2xl rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[#F1EFEA]">Delete Form?</DialogTitle>
            <DialogDescription className="text-xs text-[#9A9D96]">
              Are you sure you want to delete &ldquo;{deletingForm?.title}&rdquo;? This permanently removes the form and all recorded responses.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={isDeleting}
              className="border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] text-xs cursor-pointer"
              onClick={() => setDeletingForm(null)}
            >
              Cancel
            </Button>

            <Button
              size="sm"
              variant="destructive"
              disabled={isDeleting}
              className="text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              onClick={async () => {
                if (!deletingForm) return;
                try {
                  setIsDeleting(true);
                  await deleteFormAsync({ formId: deletingForm.id });
                  posthog.capture("form_deleted");
                  toast.success("Form deleted successfully");
                  setDeletingForm(null);
                } catch (err: unknown) {
                  console.error("Failed to delete form:", err);
                  toast.error(err instanceof Error ? err.message : "Failed to delete form. Please try again.");
                } finally {
                  setIsDeleting(false);
                }
              }}
            >
              {isDeleting ? <Loader2 className="size-3.5 animate-spin" /> : null}
              <span>{isDeleting ? "Deleting..." : "Delete Form"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function FormsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 overflow-y-auto bg-[#0D0F10] text-[#F1EFEA] p-4 md:p-8 space-y-6">
          <div className="h-16 rounded-2xl bg-sumi-surface border border-[rgba(241,239,234,0.08)] animate-pulse" />
          <div className="h-64 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-sumi-surface animate-pulse" />
        </div>
      }
    >
      <FormsContent />
    </Suspense>
  );
}
