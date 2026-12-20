"use client";
import { trpc } from "~/trpc/client";
import { toast } from "sonner";

import React, { use, useState, useMemo } from "react";
import Link from "next/link";
import { formatDistanceToNow, isToday } from "date-fns";
import {
  ArrowLeft,
  FileCode,
  Search,
  MessageSquare,
  Clock,
  Calendar,
  Globe,
  FileEdit,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Paperclip,
  Download,
  FileSpreadsheet,
  Brain,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Input } from "~/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { useGetOwnerForm, useGetFields, useGetFormSubmissions } from "~/hooks/api/form";
import { extractRespondentName, parseFileAttachments } from "~/lib/submission-utils";
import {
  exportSubmissionsToCSV,
  exportSubmissionsToXLSX,
  exportSubmissionsToJSON,
} from "~/lib/export-utils";
import { MobilePageHeader } from "~/components/layout/MobilePageHeader";
import { FormExecutiveDigest } from "~/components/submissions/FormExecutiveDigest";
import { ChatWithSubmissionsModal } from "~/components/submissions/ChatWithSubmissionsModal";
import {
  SubmissionInsightDrawer,
  type SubmissionDrawerItem,
  type SubmissionInsightRecord,
} from "~/components/submissions/SubmissionInsightDrawer";
import { SentimentBadge } from "~/components/submissions/SentimentBadge";
import { useBatchAnalyze } from "~/hooks/api/ai";
import { useGetFormIntegrations } from "~/hooks/api/integration";
import { Bot } from "lucide-react";
import { DataState, TableSkeleton, CardListSkeleton } from "~/components/ui/data-state";

interface SubmissionAttachmentValueItem {
  formFieldId?: string;
  label?: string;
  labelKey?: string;
  type?: string;
  value?: string | null;
}

export interface ProcessedSubmissionItem {
  id: string;
  createdAt?: Date | string | null;
  values?: Array<{
    formFieldId: string;
    label?: string;
    labelKey?: string;
    type?: string;
    value: string;
  }> | null;
  fields?: Array<{
    id: string;
    label: string;
    labelKey?: string;
    type?: string;
  }>;
  formTitle: string;
  respondentName: string;
  submittedDate: Date | null;
  relativeTime: string;
  aiData?: SubmissionInsightRecord | null;
  insight?: SubmissionInsightRecord | null;
}

function SubmissionAttachmentBadge({ values }: { values?: SubmissionAttachmentValueItem[] | null }) {
  if (!Array.isArray(values)) return null;

  const fileItems: Array<{ fileName: string; fileUrl: string; mimeType?: string }> = [];

  for (const v of values) {
    if (!v?.value) continue;
    const parsed = parseFileAttachments(v.value);
    for (const f of parsed) {
      fileItems.push(f);
    }
  }

  if (fileItems.length === 0) return null;

  const firstFile = fileItems[0]!;
  const extraCount = fileItems.length - 1;
  const isImg =
    firstFile.mimeType?.startsWith("image/") ||
    /\.(png|jpe?g|webp|gif|svg)$/i.test(firstFile.fileName);

  return (
    <a
      href={firstFile.fileUrl}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted border border-border text-[10px] text-muted-foreground hover:text-foreground hover:bg-accent hover:border-input font-mono transition-colors max-w-35"
      title={`Open ${firstFile.fileName}`}
    >
      {isImg ? (
        <Eye className="size-3 text-blue-700 dark:text-blue-400 shrink-0" />
      ) : (
        <Paperclip className="size-3 text-blue-700 dark:text-blue-400 shrink-0" />
      )}
      <span className="truncate">{firstFile.fileName}</span>
      {extraCount > 0 && <span className="font-mono text-foreground">+{extraCount}</span>}
    </a>
  );
}

export default function FormSubmissionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const formId = resolvedParams.id;

  const { form, isLoading: isFormLoading } = useGetOwnerForm(formId);
  const { fields } = useGetFields(formId);
  const { submissions, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading: isSubmissionsLoading, error: submissionsError, refetch } = useGetFormSubmissions(formId);
  const { integrations, isLoading: isIntegrationsLoading } = useGetFormIntegrations(formId);
  const googleSheetsIntegration = integrations?.find((integration) => integration.provider === "google_sheets");

  // Search, Sort & Pagination State
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // AI Insights State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedInsightSub, setSelectedInsightSub] = useState<SubmissionDrawerItem | null>(null);
  // Keep rate-limited AI operations out of the initial submissions request batch.
  const loadInsights = !!form && !isSubmissionsLoading && !submissionsError;
  const { mutate: batchAnalyze, isPending: isBatchAnalyzing, jobStatus: batchStatus, isError: batchError } = useBatchAnalyze(formId, loadInsights);

  // Compute Summary Statistics
  const stats = useMemo(() => {
    if (!submissions) {
      return { total: 0, today: 0, lastSubmission: "No submissions yet" };
    }

    const total = submissions.length;
    const today = submissions.filter((s) => s.createdAt && isToday(new Date(s.createdAt))).length;

    const lastSubmissionDate =
      submissions.length > 0 && submissions[0]?.createdAt
        ? new Date(submissions[0].createdAt)
        : null;

    const lastSubmission = lastSubmissionDate
      ? formatDistanceToNow(lastSubmissionDate, { addSuffix: true })
          .replace("about ", "")
          .replace("less than a minute ago", "Just now")
      : "No submissions yet";

    return { total, today, lastSubmission };
  }, [submissions]);

  // Process Filtered & Sorted Submissions
  const rows = submissions;
  const api = trpc.useUtils();
  const processRows = (submissions: NonNullable<typeof rows>) => {
    let result: ProcessedSubmissionItem[] = submissions.map((sub) => {
      const respondentName = extractRespondentName(fields, sub.values);
      const submittedDate = sub.createdAt ? new Date(sub.createdAt) : null;
      const relativeTime = submittedDate
        ? formatDistanceToNow(submittedDate, { addSuffix: true })
            .replace("about ", "")
            .replace("less than a minute ago", "Just now")
        : "Recently";

      return {
        ...sub,
        formTitle: form?.title || "Untitled Form",
        respondentName,
        submittedDate,
        relativeTime,
      };
    });

    // Apply Search Filter
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (sub) =>
          sub.respondentName.toLowerCase().includes(q) ||
          (sub.values && sub.values.some((v) => v.value.toLowerCase().includes(q)))
      );
    }

    // Apply Sorting
    result.sort((a, b) => {
      if (!a.submittedDate) return 1;
      if (!b.submittedDate) return -1;
      return sortOrder === "desc"
        ? b.submittedDate.getTime() - a.submittedDate.getTime()
        : a.submittedDate.getTime() - b.submittedDate.getTime();
    });

    return result;
  };
  const processedSubmissions = processRows(rows ?? []);
  async function download(format: "CSV" | "XLSX" | "JSON") {
    try {
      const all: NonNullable<typeof rows> = [];
      let cursor: string | undefined;
      do {
        const page = await api.client.form.getFormSubmissions.query({formId,cursor,limit:100});
        all.push(...page.submissions);
        cursor = page.nextCursor ?? undefined;
      } while (cursor);
      const exporters = {CSV:exportSubmissionsToCSV,XLSX:exportSubmissionsToXLSX,JSON:exportSubmissionsToJSON};
      await exporters[format](processRows(all),form?.title || "form",fields);
    } catch { toast.error("Export failed. Please try again."); }
  }


  // Pagination Logic
  const totalPages = Math.ceil(processedSubmissions.length / pageSize) || 1;
  const paginatedSubmissions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedSubmissions.slice(start, start + pageSize);
  }, [processedSubmissions, currentPage, pageSize]);

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-thin scrollbar-thumb-neutral-800 relative">
      {(batchStatus === "failed" || batchError) && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">Submission analysis failed. You can retry it.</p>}
      {/* Standardized Mobile Page Header */}
      <MobilePageHeader
        title="Submissions"
        subtitle={form?.title || "Form Submissions"}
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
        actions={
          <Button
            size="sm"
            onClick={() => setIsChatOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-8 px-2.5 rounded-xl cursor-pointer"
          >
            <Bot className="size-3.5 mr-1" />
            AI Chat
          </Button>
        }
        moreMenuItems={
          <>
            <DropdownMenuItem
              onClick={() => batchAnalyze({ formId })}
              disabled={isBatchAnalyzing || !submissions?.length}
              className="text-xs cursor-pointer py-2 rounded-lg font-medium text-foreground hover:bg-muted"
            >
              <Bot className="size-3.5 mr-2 text-indigo-700 dark:text-indigo-400" />
              {isBatchAnalyzing ? "Analyzing All..." : "Analyze All Submissions"}
            </DropdownMenuItem>
          </>
        }
      />

      {/* Desktop Header Bar */}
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
            <span>Form Analytics &amp; Submissions</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <span>{isFormLoading ? "Loading..." : form?.title || "Form Submissions"}</span>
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
            <p className="text-xs md:text-sm text-muted-foreground">
              {form?.description || "Review and analyze submission responses recorded for this form."}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => batchAnalyze({ formId })}
              disabled={isBatchAnalyzing || !submissions?.length}
              variant="outline"
              className="bg-card border-border hover:bg-secondary text-foreground"
            >
              {isBatchAnalyzing ? "Analyzing..." : "Analyze All"}
            </Button>
            <Button
              onClick={() => setIsChatOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Bot className="mr-2 h-4 w-4" />
              Chat with AI
            </Button>
          </div>
        </div>
      </div>

      {!isIntegrationsLoading && (
        googleSheetsIntegration ? (
          <Link
            href={`/dashboard/forms/${formId}/integrations`}
            className="relative z-10 flex items-center justify-between gap-4 rounded-lg border border-emerald-400/15 bg-emerald-500/5 px-4 py-3 text-sm transition-colors hover:bg-emerald-500/10"
          >
            <span className="inline-flex min-w-0 items-center gap-2 text-foreground"><FileSpreadsheet className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" /><span className="truncate">Google Sheets <span className="text-emerald-700 dark:text-emerald-400">• Connected</span></span></span>
            <span className="shrink-0 text-xs font-medium text-muted-foreground">Manage</span>
          </Link>
        ) : (
          <div className="relative z-10 flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0"><p className="font-medium text-foreground">Automatically send responses to Google Sheets.</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Keep your form responses in the spreadsheet your team already uses.</p></div>
            <Button asChild variant="outline" size="sm" className="shrink-0 border-border bg-muted text-foreground hover:bg-accent"><Link href={`/dashboard/forms/${formId}/integrations`}><FileSpreadsheet className="size-3.5" /> Connect Google Sheets</Link></Button>
          </div>
        )
      )}

      {loadInsights && <FormExecutiveDigest formId={formId} />}

      {/* 1. Summary Statistics Cards */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Responses */}
        <div className="p-4 sm:p-5 rounded-lg border border-border bg-card backdrop-blur-xl space-y-2 sm:space-y-3 transition-all hover:border-input">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Total Responses</span>
            <div className="p-1.5 sm:p-2 rounded-xl border border-border bg-muted text-studio-brand">
              <MessageSquare className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">{stats.total}</span>
            <span className="text-[10px] sm:text-xs text-muted-foreground font-medium hidden sm:inline">all-time entries</span>
          </div>
        </div>

        {/* Responses Today */}
        <div className="p-4 sm:p-5 rounded-lg border border-border bg-card backdrop-blur-xl space-y-2 sm:space-y-3 transition-all hover:border-input">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Today</span>
            <div className="p-1.5 sm:p-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <Calendar className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">{stats.today}</span>
            <span className="text-[10px] sm:text-xs text-emerald-700 dark:text-emerald-400/90 font-medium hidden sm:inline">received today</span>
          </div>
        </div>

        {/* Last Submission */}
        <div className="p-4 sm:p-5 rounded-lg border border-border bg-card backdrop-blur-xl space-y-2 sm:space-y-3 transition-all hover:border-input">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Last Entry</span>
            <div className="p-1.5 sm:p-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400">
              <Clock className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-bold tracking-tight text-foreground truncate max-w-35 sm:max-w-45">
              {stats.lastSubmission}
            </span>
          </div>
        </div>

        {/* Form Status */}
        <div className="p-4 sm:p-5 rounded-lg border border-border bg-card backdrop-blur-xl space-y-2 sm:space-y-3 transition-all hover:border-input">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider">Status</span>
            <div className="p-1.5 sm:p-2 rounded-xl border border-border bg-muted text-foreground">
              {form?.isPublished ? <Globe className="size-3.5 sm:size-4" /> : <FileEdit className="size-3.5 sm:size-4" />}
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-xl font-bold tracking-tight text-foreground">
              {form?.isPublished ? "Published" : "Draft"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Submissions Table & Controls */}
      <div className="relative z-10 rounded-lg border border-border bg-card backdrop-blur-xl p-4 sm:p-6 space-y-4">
        {/* Controls Bar: Search & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search by respondent name" placeholder="Search by respondent name…"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground text-xs h-9 pl-9 rounded-xl focus-visible:border-input focus-visible:ring-0"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
              className="h-9 px-3 rounded-xl border-border bg-muted text-foreground hover:bg-accent text-xs font-medium cursor-pointer"
            >
              <ArrowUpDown className="size-3.5 mr-1.5 text-muted-foreground" />
              <span>{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={processedSubmissions.length === 0}
                  className="h-9 px-3 rounded-xl border-border bg-muted text-foreground hover:bg-accent text-xs font-medium cursor-pointer"
                >
                  <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                  <span>Export</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 bg-secondary border-border text-foreground rounded-xl shadow-md p-1">
                <DropdownMenuItem
                  onClick={() => void download("XLSX")}
                  className="text-xs cursor-pointer py-2 rounded-lg font-medium text-foreground hover:bg-muted"
                >
                  <FileSpreadsheet className="size-3.5 mr-2 text-emerald-700 dark:text-emerald-400" />
                  Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => void download("CSV")}
                  className="text-xs cursor-pointer py-2 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <FileText className="size-3.5 mr-2 text-muted-foreground" />
                  CSV (.csv)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => void download("JSON")}
                  className="text-xs cursor-pointer py-2 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <FileCode className="size-3.5 mr-2 text-studio-brand" />
                  JSON (.json)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Submissions List Area with DataState */}
        <DataState
          isLoading={isSubmissionsLoading}
          error={submissionsError}
          onRetry={refetch}
          empty={!isSubmissionsLoading && !submissionsError && paginatedSubmissions.length === 0}
          emptyTitle={searchQuery ? "No matching responses found" : "No responses collected yet"}
          emptyDescription={
            searchQuery
              ? "Try adjusting your search keywords."
              : "Responses will appear here once respondents submit your published form."
          }
          loadingComponent={
            <>
              <CardListSkeleton count={4} className="sm:hidden" />
              <TableSkeleton rows={6} cols={6} className="hidden sm:block" />
            </>
          }
        >
          {/* Mobile View: Cards */}
          <div className="block sm:hidden space-y-2.5">
            {paginatedSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="p-3.5 rounded-xl border border-border bg-background space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/dashboard/submissions/${sub.id}`}
                    className="flex items-center gap-2 min-w-0"
                  >
                    <span className="size-1.5 rounded-full bg-studio-brand shrink-0" />
                    <span className="text-xs font-semibold text-foreground truncate">{sub.respondentName}</span>
                  </Link>

                  <Badge
                    variant="outline"
                    className="text-[9px] font-mono border-emerald-500/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 shrink-0"
                  >
                    Received
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono pt-2 border-t border-border">
                  <span>{sub.relativeTime}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedInsightSub(sub)}
                      className="text-indigo-700 dark:text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-sans text-xs bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      <Brain className="size-3" />
                      <span>{sub.insight || sub.aiData ? "Insight" : "Analyze"}</span>
                    </button>
                    <Link
                      href={`/dashboard/submissions/${sub.id}`}
                      className="text-muted-foreground hover:text-foreground flex items-center gap-1 font-sans text-xs bg-secondary hover:bg-muted px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <Eye className="size-3" />
                      <span>View</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop View: Table */}
          <div className="hidden sm:block rounded-xl border border-border bg-background overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/60">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs font-semibold text-muted-foreground">Respondent</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Submitted At</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">AI Insight</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedSubmissions.map((sub) => (
                  <TableRow key={sub.id} className="border-border text-xs hover:bg-secondary transition-colors">
                    <TableCell className="font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/submissions/${sub.id}`}
                          className="hover:underline hover:text-foreground inline-flex items-center gap-2"
                        >
                          <span className="size-1.5 rounded-full bg-studio-brand" />
                          <span>{sub.respondentName}</span>
                        </Link>
                        <SubmissionAttachmentBadge values={sub.values} />
                      </div>
                    </TableCell>

                    <TableCell className="text-muted-foreground font-mono text-[11px]">
                      {sub.relativeTime}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-mono border-emerald-500/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5"
                      >
                        Received
                      </Badge>
                    </TableCell>

                    <TableCell>
                      {sub.aiData || sub.insight ? (
                        <button 
                          onClick={() => setSelectedInsightSub(sub)}
                          className="hover:opacity-80 transition-opacity"
                        >
                          <SentimentBadge 
                            sentiment={sub.aiData?.sentiment || sub.insight?.sentiment || "NEUTRAL"} 
                            score={sub.aiData?.leadScore ?? sub.insight?.leadScore} 
                          />
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedInsightSub(sub)}
                          className="text-[10px] text-muted-foreground hover:text-foreground font-mono bg-secondary hover:bg-muted border border-border px-2 py-0.5 rounded transition-colors"
                        >
                          View Insight
                        </button>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg cursor-pointer"
                        asChild
                      >
                        <Link href={`/dashboard/submissions/${sub.id}`}>
                          <Eye className="size-3 mr-1" />
                          View Details
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DataState>

        {/* Pagination Bar */}
        {hasNextPage && <Button disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>Load more responses</Button>}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground font-mono">
              Page {currentPage} of {totalPages} &bull; {processedSubmissions.length} entries
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="size-8 rounded-lg border-border bg-muted text-foreground disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="size-4" />
              </Button>

              <Button
                variant="outline"
                size="icon"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="size-8 rounded-lg border-border bg-muted text-foreground disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <ChatWithSubmissionsModal 
        open={isChatOpen} 
        onOpenChange={setIsChatOpen} 
        formId={formId} 
      />

      <SubmissionInsightDrawer 
        open={!!selectedInsightSub} 
        onOpenChange={(open) => !open && setSelectedInsightSub(null)} 
        submission={selectedInsightSub} 
      />
    </div>
  );
}
