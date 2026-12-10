"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { motion } from "motion/react";
import {
  Plus,
  FileText,
  Globe,
  FileEdit,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Clock,
  Pencil,
  Trash2,
  LayoutTemplate,
  Palette,
  Inbox,
  ChevronDown,
  ChevronUp,
  Share2,
  Brain,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { ShareModal } from "~/components/form-builder/ShareModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "~/components/ui/dialog";
import {
  useListForms,
  useDeleteForm,
  useGetAllUserSubmissions,
  type FormListItem,
  type UserSubmissionItem,
} from "~/hooks/api/form";
import { extractRespondentName } from "~/lib/submission-utils";
import dynamic from "next/dynamic";
import { CreateFormModal } from "~/components/form-builder/CreateFormModal";
import { useIsMobile } from "~/hooks/use-mobile";
import { DataState } from "~/components/ui/data-state";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import posthog from "posthog-js";

const ChartAreaInteractive = dynamic(
  () => import("~/components/chart-area-interactive").then((mod) => mod.ChartAreaInteractive),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 rounded-2xl bg-sumi-surface border border-[rgba(241,239,234,0.08)] flex items-center justify-center text-xs text-[#9A9D96]">
        Loading analytics...
      </div>
    ),
  }
);

// Motion Variants for Staggered Entrance
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export default function DashboardOverviewPage() {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { forms, isLoading: isFormsLoading, error: formsError, refetch: refetchForms } = useListForms();
  const { deleteFormAsync } = useDeleteForm();
  const { submissions: allSubmissions, isLoading: isSubmissionsLoading, error: submissionsError, refetch: refetchSubmissions } = useGetAllUserSubmissions();

  const [deletingForm, setDeletingForm] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [sharingForm, setSharingForm] = useState<{ id: string; title: string } | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [analyticsExpanded, setAnalyticsExpanded] = useState(false);
  const [showMetricsBreakdown, setShowMetricsBreakdown] = useState(false);

  const handleCreateForm = () => {
    setCreateModalOpen(true);
  };

  // Compute Statistics
  const stats = useMemo(() => {
    if (!forms) {
      return { total: 0, published: 0, draft: 0, totalResponses: 0 };
    }

    const total = forms.length;
    const published = forms.filter((f: FormListItem) => f.isPublished).length;
    const draft = total - published;
    const totalResponses = forms?.reduce((count,form)=>count+(form.submissionCount ?? 0),0) ?? 0;

    return { total, published, draft, totalResponses };
  }, [forms]);

  // Compute Last Activity and Sort Recent Forms in Descending Order
  const sortedForms = useMemo(() => {
    if (!forms) return [];

    return [...forms]
      .map((form: FormListItem) => {
        const activityDate = form.createdAt ? new Date(form.createdAt) : null;
        const timeDistance = activityDate
          ? formatDistanceToNow(activityDate, { addSuffix: true })
              .replace("about ", "")
              .replace("less than a minute ago", "Just now")
          : "No activity yet";

        return {
          ...form,
          activityDate,
          lastActivityText: timeDistance,
        };
      })
      .sort((a, b) => {
        if (!a.activityDate) return 1;
        if (!b.activityDate) return -1;
        return b.activityDate.getTime() - a.activityDate.getTime();
      });
  }, [forms]);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 overflow-y-auto bg-transparent text-[#F1EFEA] p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-thin scrollbar-thumb-neutral-800 relative z-10 transform-gpu"
    >
      {/* Top Header & Quick Actions */}
      <motion.div variants={itemVariants} className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sumi-border pb-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-[rgba(241,239,234,0.08)] bg-sumi-surface text-[11px] font-medium text-[#F1EFEA] backdrop-blur-md mb-1">
            <span className="size-1.5 rounded-full bg-[#D83A1E]" />
            <span>Workspace Overview</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#F1EFEA]">
            Dashboard
          </h1>
          <p className="text-xs md:text-sm text-[#9A9D96] font-normal">
            Monitor form activity, recent submissions, and performance metrics across your workspace.
          </p>
        </div>

        {/* Quick Action Header Buttons */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleCreateForm}
            size="sm"
            className="w-full sm:w-auto h-10 sm:h-9 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs transition-all duration-200 ease-out shadow-xs hover:bg-[#FFFFFF] px-4 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="size-4 text-[#0D0F10]" />
            <span>Create Form</span>
          </Button>
        </div>
      </motion.div>

      {/* 1. Statistics Cards (Desktop: 4 Cards, Mobile: 2-Card Priority + Breakdown Toggle) */}
      <motion.div variants={itemVariants} className="relative z-10 space-y-3">
        {/* Mobile View: 2 Primary Metric Cards */}
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          {/* Total Forms */}
          <div className="p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md space-y-2">
            <div className="flex items-center justify-between text-[#9A9D96]">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A9D96]">Total Forms</span>
              <FileText className="size-3.5 text-[#9A9D96]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-[#F1EFEA]">{stats.total}</span>
              <span className="text-[10px] text-slate-text font-medium">forms</span>
            </div>
          </div>

          {/* Total Responses */}
          <div className="p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md space-y-2">
            <div className="flex items-center justify-between text-[#9A9D96]">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A9D96]">Responses</span>
              <MessageSquare className="size-3.5 text-[#D83A1E]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-[#F1EFEA]">{stats.totalResponses}</span>
              <span className="text-[10px] text-slate-text font-medium">recorded</span>
            </div>
          </div>
        </div>

        {/* Mobile Status Breakdown Toggle */}
        <div className="sm:hidden">
          <button
            type="button"
            onClick={() => setShowMetricsBreakdown(!showMetricsBreakdown)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-[rgba(241,239,234,0.08)] bg-sumi-surface text-xs text-[#9A9D96] active:bg-[#1A1E21] transition-colors"
          >
            <span className="text-[11px]">
              Status breakdown: <strong className="text-[#F1EFEA] font-medium">{stats.published}</strong> Live, <strong className="text-[#F1EFEA] font-medium">{stats.draft}</strong> Drafts
            </span>
            {showMetricsBreakdown ? <ChevronUp className="size-3.5 text-[#9A9D96]" /> : <ChevronDown className="size-3.5 text-[#9A9D96]" />}
          </button>

          {showMetricsBreakdown && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-emerald-400 uppercase font-semibold">Published</span>
                  <Globe className="size-3 text-emerald-400" />
                </div>
                <span className="text-lg font-bold text-[#F1EFEA]">{stats.published}</span>
              </div>
              <div className="p-3 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-amber-400 uppercase font-semibold">Drafts</span>
                  <FileEdit className="size-3 text-amber-400" />
                </div>
                <span className="text-lg font-bold text-[#F1EFEA]">{stats.draft}</span>
              </div>
            </div>
          )}
        </div>

        {/* Desktop View: 4 Full-Size Cards */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Forms */}
          <div className="p-5 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md transform-gpu space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sumi-border-strong hover:bg-[#1A1E21] group ">
            <div className="flex items-center justify-between text-[#9A9D96]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9D96]">Total Forms</span>
              <div className="p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:border-sumi-border-strong group-hover:text-[#F1EFEA] transition-all">
                <FileText className="size-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-4xl font-bold tracking-tight text-[#F1EFEA]">{stats.total}</span>
              <span className="text-xs text-slate-text font-medium">forms in workspace</span>
            </div>
          </div>

          {/* Published Forms */}
          <div className="p-5 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md transform-gpu space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sumi-border-strong hover:bg-[#1A1E21] group">
            <div className="flex items-center justify-between text-[#9A9D96]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9D96]">Published</span>
              <div className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 group-hover:border-emerald-500/50 transition-all">
                <Globe className="size-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-4xl font-bold tracking-tight text-[#F1EFEA]">{stats.published}</span>
              <span className="text-xs text-emerald-400/90 font-medium">live &amp; accepting</span>
            </div>
          </div>

          {/* Draft Forms */}
          <div className="p-5 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md transform-gpu space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sumi-border-strong hover:bg-[#1A1E21] group">
            <div className="flex items-center justify-between text-[#9A9D96]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9D96]">Drafts</span>
              <div className="p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 group-hover:border-amber-500/50 transition-all">
                <FileEdit className="size-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-4xl font-bold tracking-tight text-[#F1EFEA]">{stats.draft}</span>
              <span className="text-xs text-amber-400/90 font-medium">in progress</span>
            </div>
          </div>

          {/* Total Responses */}
          <div className="p-5 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md transform-gpu space-y-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sumi-border-strong hover:bg-[#1A1E21] group">
            <div className="flex items-center justify-between text-[#9A9D96]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9D96]">Total Responses</span>
              <div className="p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#D83A1E] group-hover:border-sumi-border-strong transition-all">
                <MessageSquare className="size-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-4xl font-bold tracking-tight text-[#F1EFEA]">{stats.totalResponses}</span>
              <span className="text-xs text-slate-text font-medium">recorded submissions</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* First-Run Onboarding Experience (Only visible when user has 0 forms) */}
      {!isFormsLoading && forms && forms.length === 0 && (
        <motion.div
          variants={itemVariants}
          className="relative z-10 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-xl p-5 sm:p-7 space-y-5 shadow-2xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-[11px] font-mono text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span>Quick Start Guide</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#F1EFEA]">
                Create your first form
              </h2>
              <p className="text-xs sm:text-sm text-[#9A9D96]">
                Get started in seconds. Build with drag &amp; drop or pick from pre-styled visual templates.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="h-9 px-3.5 rounded-xl border-[rgba(241,239,234,0.08)] bg-[#22272B] text-xs font-semibold text-[#F1EFEA] hover:bg-[#2A3035] cursor-pointer"
              >
                <Link href="/dashboard/templates">
                  <LayoutTemplate className="size-3.5 mr-1.5 text-[#9A9D96]" />
                  <span>Start from Template</span>
                </Link>
              </Button>

              <Button
                size="sm"
                onClick={handleCreateForm}
                className="h-9 px-4 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs hover:bg-[#FFFFFF] shadow-xs cursor-pointer"
              >
                <Plus className="size-3.5 mr-1 text-[#0D0F10]" />
                <span>Build from Scratch</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-sumi-border text-xs">
            <div className="p-3.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-1">
              <div className="flex items-center gap-2 text-[#F1EFEA] font-semibold">
                <span className="size-5 rounded-full bg-[#22272B] text-[#F1EFEA] flex items-center justify-center text-[10px] font-mono">1</span>
                <span>Choose a Template</span>
              </div>
              <p className="text-[11px] text-[#9A9D96] pl-7">Select a layout or start blank from scratch.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-1">
              <div className="flex items-center gap-2 text-[#9A9D96] font-semibold">
                <span className="size-5 rounded-full bg-[#22272B] text-[#9A9D96] flex items-center justify-center text-[10px] font-mono">2</span>
                <span>Add Your Questions</span>
              </div>
              <p className="text-[11px] text-[#9A9D96] pl-7">Drag &amp; drop fields and configure validation.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-1">
              <div className="flex items-center gap-2 text-[#9A9D96] font-semibold">
                <span className="size-5 rounded-full bg-[#22272B] text-[#9A9D96] flex items-center justify-center text-[10px] font-mono">3</span>
                <span>Publish &amp; Embed</span>
              </div>
              <p className="text-[11px] text-[#9A9D96] pl-7">Share your live link or embed iframe into your website.</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* 2. Recent Forms Section (Prioritized on Mobile: Work First) */}
      <motion.div variants={itemVariants} className="relative z-10 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md transform-gpu p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-[#9A9D96]" />
            <h3 className="text-sm font-bold text-[#F1EFEA] tracking-tight">Recent Forms</h3>
          </div>
          <Link href="/dashboard/forms" className="text-xs text-[#9A9D96] hover:text-[#F1EFEA] font-medium flex items-center gap-1">
            <span>View All</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        {/* Desktop View: Table */}
        <div className="hidden sm:block rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] overflow-x-auto">
          <Table>
            <TableHeader className="bg-sumi-surface border-b border-sumi-border">
              <TableRow className="border-sumi-border hover:bg-transparent">
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Form Name</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Status</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Visibility</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Responses</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Created At</TableHead>
                <TableHead className="text-xs font-semibold text-[#F1EFEA]">Last Activity</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {formsError ? (
                <TableRow className="border-sumi-border hover:bg-transparent">
                  <TableCell colSpan={7} className="py-6">
                    <DataState error={formsError} onRetry={refetchForms}>
                      <div />
                    </DataState>
                  </TableCell>
                </TableRow>
              ) : isFormsLoading ? (
                <TableRow className="border-sumi-border">
                  <TableCell colSpan={7} className="h-24 text-center text-xs text-slate-text animate-pulse">
                    Loading forms...
                  </TableCell>
                </TableRow>
              ) : sortedForms.length === 0 ? (
                <TableRow className="border-sumi-border hover:bg-transparent">
                  <TableCell colSpan={7} className="py-12">
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="p-3.5 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96]">
                        <FileText className="size-6" />
                      </div>
                      <div className="space-y-1 max-w-sm">
                        <h4 className="text-sm font-semibold text-[#F1EFEA] tracking-tight">No forms created yet</h4>
                        <p className="text-xs text-[#9A9D96] font-normal">
                          Click &ldquo;+ Create Form&rdquo; to build your first form and start collecting submissions.
                        </p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                sortedForms.slice(0, 5).map((form) => (
                  <TableRow
                    key={form.id}
                    onClick={() => router.push(`/dashboard/forms/${form.id}/submissions`)}
                    className="border-sumi-border hover:bg-[#1A1E21] cursor-pointer text-xs transition-colors group"
                  >
                    {/* Form Name */}
                    <TableCell className="font-semibold text-[#F1EFEA]">
                      <div className="flex flex-col min-w-0">
                        <span className="truncate max-w-xs group-hover:text-white transition-colors">{form.title}</span>
                        {form.description && (
                          <span className="text-[10px] text-slate-text truncate font-normal">
                            {form.description}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* Status */}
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

                    {/* Visibility */}
                    <TableCell className="text-[#9A9D96]">
                      {form.isPublished ? "Public Link" : "Private"}
                    </TableCell>

                    {/* Responses */}
                    <TableCell className="font-mono text-[#9A9D96]">
                      {`${form.submissionCount ?? 0} response${(form.submissionCount ?? 0) === 1 ? "" : "s"}`}
                    </TableCell>

                    {/* Created At */}
                    <TableCell className="text-slate-text font-mono text-[11px]">
                      {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : "—"}
                    </TableCell>

                    {/* Last Activity */}
                    <TableCell className="font-semibold text-[#F1EFEA]">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1A1E21] border border-[rgba(241,239,234,0.08)] text-xs">
                        <span className="size-1.5 rounded-full bg-[#D83A1E]" />
                        {form.lastActivityText}
                      </span>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {form.isPublished && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2.5 text-xs text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] rounded-lg cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSharingForm({ id: form.id, title: form.title });
                            }}
                          >
                            <Share2 className="size-3 mr-1" />
                            Share
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2.5 text-xs text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] rounded-lg cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/dashboard/forms/${form.id}`);
                          }}
                        >
                          <Pencil className="size-3 mr-1" />
                          Edit
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-slate-text hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingForm({ id: form.id, title: form.title });
                          }}
                          title="Delete form"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile View: Form Cards List */}
        <div className="block sm:hidden space-y-3">
          {formsError ? (
            <DataState error={formsError} onRetry={refetchForms}>
              <div />
            </DataState>
          ) : isFormsLoading ? (
            <div className="p-6 text-center text-xs text-slate-text animate-pulse bg-[#0D0F10] rounded-xl border border-[rgba(241,239,234,0.08)]">
              Loading forms...
            </div>
          ) : sortedForms.length === 0 ? (
            <div className="p-8 text-center bg-[#0D0F10] rounded-xl border border-[rgba(241,239,234,0.08)] space-y-2">
              <FileText className="size-6 text-slate-text mx-auto" />
              <p className="text-xs text-[#9A9D96]">No forms created yet. Tap &ldquo;Create Form&rdquo; to begin.</p>
            </div>
          ) : (
            sortedForms.slice(0, 5).map((form) => (
              <div
                key={form.id}
                onClick={() => router.push(`/dashboard/forms/${form.id}/submissions`)}
                className="p-4 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] active:bg-[#1A1E21] transition-colors space-y-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-[#F1EFEA] truncate">{form.title}</h4>
                    {form.description && (
                      <p className="text-xs text-[#9A9D96] truncate mt-0.5">{form.description}</p>
                    )}
                  </div>
                  <Badge
                    variant={form.isPublished ? "default" : "secondary"}
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full shrink-0 ${
                      form.isPublished
                        ? "bg-[#F1EFEA] text-[#0D0F10] font-bold"
                        : "bg-[#22272B] text-[#9A9D96] border border-[rgba(241,239,234,0.08)]"
                    }`}
                  >
                    {form.isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs text-[#9A9D96] pt-1 border-t border-sumi-border font-mono">
                  <span>{`${form.submissionCount ?? 0} responses`}</span>
                  <span className="text-[11px] text-slate-text">{form.lastActivityText}</span>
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
                      router.push(`/dashboard/forms/${form.id}`);
                    }}
                  >
                    <Pencil className="size-3 sm:size-3.5 mr-1 text-[#9A9D96]" />
                    <span>Edit</span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 sm:size-8 text-slate-text hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingForm({ id: form.id, title: form.title });
                    }}
                    title="Delete form"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>

      {/* 3. Recent Submissions Section */}
      <motion.div variants={itemVariants} className="relative z-10 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-md transform-gpu p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="size-4 text-[#D83A1E]" />
            <h3 className="text-sm font-bold text-[#F1EFEA] tracking-tight">Recent Submissions</h3>
          </div>
          <Link href="/dashboard/submissions" className="text-xs text-[#9A9D96] hover:text-[#F1EFEA] font-medium flex items-center gap-1">
            <span>View All</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        {/* Desktop View: Table */}
        <div className="hidden sm:block rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] overflow-x-auto">
          <Table>
            <TableHeader className="bg-sumi-surface border-b border-sumi-border">
              <TableRow className="border-sumi-border hover:bg-transparent">
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Respondent</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Form Name</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Submitted At</TableHead>
                <TableHead className="text-xs font-semibold text-[#9A9D96]">Status</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {submissionsError ? (
                <TableRow className="border-sumi-border hover:bg-transparent">
                  <TableCell colSpan={4} className="py-6">
                    <DataState error={submissionsError} onRetry={refetchSubmissions}>
                      <div />
                    </DataState>
                  </TableCell>
                </TableRow>
              ) : isSubmissionsLoading ? (
                <TableRow className="border-sumi-border hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-xs text-slate-text animate-pulse">
                    Loading recent submissions...
                  </TableCell>
                </TableRow>
              ) : !allSubmissions || allSubmissions.length === 0 ? (
                <TableRow className="border-sumi-border hover:bg-transparent">
                  <TableCell colSpan={4} className="py-12">
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="p-3.5 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96]">
                        <MessageSquare className="size-6 text-[#9A9D96]" />
                      </div>
                      <div className="space-y-1 max-w-sm">
                        <h4 className="text-sm font-semibold text-[#F1EFEA] tracking-tight">No responses yet</h4>
                        <p className="text-xs text-[#9A9D96] font-normal">
                          Share your form to start collecting submissions.
                        </p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                allSubmissions.slice(0, 5).map((sub: UserSubmissionItem) => {
                  const respondentName = extractRespondentName(sub.fields, sub.values);
                  const relativeTime = sub.createdAt
                    ? formatDistanceToNow(new Date(sub.createdAt), { addSuffix: true })
                        .replace("about ", "")
                        .replace("less than a minute ago", "Just now")
                    : "Recently";

                  return (
                    <TableRow key={sub.id} className="border-sumi-border text-xs hover:bg-[#1A1E21] transition-colors group">
                      <TableCell className="font-semibold text-[#F1EFEA]">
                        <Link
                          href={`/dashboard/submissions/${sub.id}`}
                          className="hover:underline hover:text-white inline-flex items-center gap-1.5"
                        >
                          <span className="size-1.5 rounded-full bg-[#D83A1E]" />
                          <span>{respondentName}</span>
                        </Link>
                      </TableCell>

                      <TableCell className="text-[#9A9D96]">
                        <Link
                          href={`/dashboard/forms/${sub.formId}/submissions`}
                          className="hover:underline text-[#9A9D96] hover:text-[#F1EFEA]"
                        >
                          {sub.formTitle}
                        </Link>
                      </TableCell>

                      <TableCell className="text-slate-text font-mono text-[11px]">
                        {relativeTime}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                        >
                          Received
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile View: Submission Cards */}
        <div className="block sm:hidden space-y-2.5">
          {submissionsError ? (
            <DataState error={submissionsError} onRetry={refetchSubmissions}>
              <div />
            </DataState>
          ) : isSubmissionsLoading ? (
            <div className="p-6 text-center text-xs text-slate-text animate-pulse bg-[#0D0F10] rounded-xl border border-[rgba(241,239,234,0.08)]">
              Loading recent submissions...
            </div>
          ) : !allSubmissions || allSubmissions.length === 0 ? (
            <div className="p-6 text-center bg-[#0D0F10] rounded-xl border border-[rgba(241,239,234,0.08)] space-y-1">
              <p className="text-xs text-[#9A9D96]">No submissions recorded yet.</p>
            </div>
          ) : (
            allSubmissions.slice(0, 4).map((sub: UserSubmissionItem) => {
              const respondentName = extractRespondentName(sub.fields, sub.values);
              const relativeTime = sub.createdAt
                ? formatDistanceToNow(new Date(sub.createdAt), { addSuffix: true })
                    .replace("about ", "")
                    .replace("less than a minute ago", "Just now")
                : "Recently";

              return (
                <Link
                  key={sub.id}
                  href={`/dashboard/submissions/${sub.id}`}
                  className="block p-3.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] active:bg-[#1A1E21] transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="size-1.5 rounded-full bg-[#D83A1E] shrink-0" />
                      <span className="text-xs font-semibold text-[#F1EFEA] truncate">{respondentName}</span>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono border-emerald-500/30 text-emerald-400 bg-emerald-500/10 shrink-0"
                    >
                      Received
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#9A9D96] font-mono pt-1 border-t border-sumi-border">
                    <span className="truncate max-w-42.5 text-[#F1EFEA] font-sans">{sub.formTitle}</span>
                    <span className="text-slate-text">{relativeTime}</span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </motion.div>

      {/* 4. Analytics & Response Growth (Collapsible on Mobile, Expanded on Desktop) */}
      <motion.div variants={itemVariants} className="relative z-10 space-y-4">
        {/* Mobile Header with Collapse/Expand Toggle */}
        <div className="flex items-center justify-between sm:hidden">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-[#9A9D96]" />
            <h3 className="text-sm font-bold text-[#F1EFEA] tracking-tight">Analytics &amp; Growth</h3>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setAnalyticsExpanded(!analyticsExpanded)}
            className="h-7 px-2.5 rounded-lg border-[rgba(241,239,234,0.08)] bg-[#22272B] text-xs text-[#9A9D96]"
          >
            <span>{analyticsExpanded ? "Hide Chart" : "View Chart"}</span>
            {analyticsExpanded ? <ChevronUp className="size-3.5 ml-1" /> : <ChevronDown className="size-3.5 ml-1" />}
          </Button>
        </div>

        {/* Desktop Header */}
        <div className="hidden sm:flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-[#9A9D96]" />
            <h3 className="text-sm font-bold text-[#F1EFEA] tracking-tight">Analytics &amp; Response Growth</h3>
          </div>
          <Badge variant="outline" className="text-[10px] font-mono border-[rgba(241,239,234,0.08)] text-[#9A9D96] bg-sumi-surface">
            Last 30 Days
          </Badge>
        </div>

        {/* Mobile: Conditionally rendered chart / Desktop: Always rendered */}
        <div className={`${analyticsExpanded ? "block" : "hidden"} sm:block`}>
          {(!isMobile || analyticsExpanded) && <ChartAreaInteractive />}
        </div>
      </motion.div>

      {/* 5. Quick Actions Section (Secondary shortcuts at the bottom) */}
      <motion.div variants={itemVariants} className="relative z-10 space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9A9D96]">Quick Shortcuts</span>
          <span className="text-[11px] text-slate-text font-medium hidden sm:inline">Shortcuts to accelerate your workflow</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Create Form Card */}
          <button
            type="button"
            onClick={handleCreateForm}
            className="group text-left relative p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-xl hover:bg-[#1A1E21] hover:border-sumi-border-strong transition-all duration-300 cursor-pointer shadow-lg hover:-translate-y-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#F1EFEA]/30 w-full"
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="p-2 sm:p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] group-hover:bg-[#F1EFEA] group-hover:text-[#0D0F10] transition-all duration-300 shadow-sm">
                <Plus className="size-4" />
              </div>
              <ArrowRight className="size-4 text-slate-text group-hover:text-[#F1EFEA] group-hover:translate-x-0.5 transition-all" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-[#F1EFEA] tracking-tight">Create Form</h4>
              <p className="text-[10px] sm:text-[11px] text-[#9A9D96] mt-0.5 font-normal truncate">New form from scratch</p>
            </div>
          </button>

          {/* AI Generator Card */}
          <button
            type="button"
            onClick={() => router.push("/dashboard/forms?view=ai")}
            className="group text-left relative p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-xl hover:bg-[#1A1E21] hover:border-indigo-500/30 transition-all duration-300 cursor-pointer shadow-lg hover:-translate-y-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500/30 w-full"
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="p-2 sm:p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] group-hover:bg-[#F1EFEA] group-hover:text-[#0D0F10] transition-all duration-300 shadow-sm">
                <Brain className="size-4" />
              </div>
              <ArrowRight className="size-4 text-slate-text group-hover:text-[#F1EFEA] group-hover:translate-x-0.5 transition-all" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-[#F1EFEA] tracking-tight">AI Generator</h4>
              <p className="text-[10px] sm:text-[11px] text-[#9A9D96] mt-0.5 font-normal truncate">Prompt to form in seconds</p>
            </div>
          </button>

          {/* Browse Templates Card */}
          <Link
            href="/dashboard/templates"
            className="group relative p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-xl hover:bg-[#1A1E21] hover:border-sumi-border-strong transition-all duration-300 cursor-pointer shadow-lg hover:-translate-y-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#F1EFEA]/30 block"
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="p-2 sm:p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:border-[rgba(241,239,234,0.25)] group-hover:text-[#F1EFEA] transition-all duration-300 shadow-sm">
                <LayoutTemplate className="size-4" />
              </div>
              <ArrowRight className="size-4 text-slate-text group-hover:text-[#F1EFEA] group-hover:translate-x-0.5 transition-all" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-[#F1EFEA] tracking-tight">Templates</h4>
              <p className="text-[10px] sm:text-[11px] text-[#9A9D96] mt-0.5 font-normal truncate">Pre-built layouts</p>
            </div>
          </Link>

          {/* Forms Management Card */}
          <Link
            href="/dashboard/forms"
            className="group relative p-3.5 sm:p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-sumi-surface backdrop-blur-xl hover:bg-[#1A1E21] hover:border-sumi-border-strong transition-all duration-300 cursor-pointer shadow-lg hover:-translate-y-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#F1EFEA]/30 block"
          >
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="p-2 sm:p-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:border-[rgba(241,239,234,0.25)] group-hover:text-[#F1EFEA] transition-all duration-300 shadow-sm">
                <Palette className="size-4" />
              </div>
              <ArrowRight className="size-4 text-slate-text group-hover:text-[#F1EFEA] group-hover:translate-x-0.5 transition-all" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-[#F1EFEA] tracking-tight">All Forms</h4>
              <p className="text-[10px] sm:text-[11px] text-[#9A9D96] mt-0.5 font-normal truncate">Manage workspace</p>
            </div>
          </Link>
        </div>
      </motion.div>

      {/* Delete Form Confirmation Dialog */}
      <Dialog open={!!deletingForm} onOpenChange={(open) => !isDeleting && !open && setDeletingForm(null)}>
        <DialogContent className="bg-[#1A1E21] border-[rgba(241,239,234,0.12)] text-[#F1EFEA] backdrop-blur-2xl rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[#F1EFEA]">Delete Form?</DialogTitle>
            <DialogDescription className="text-xs text-[#9A9D96]">
              Are you sure you want to delete &ldquo;{deletingForm?.title}&rdquo;? This action cannot be undone and will remove all form fields and submissions.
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

      {/* Create Form Options Modal */}
      <CreateFormModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSelectAI={() => router.push("/dashboard/forms?view=ai")}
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
    </motion.div>
  );
}
