"use client";
import { trpc } from "~/trpc/client";
import { toast } from "sonner";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  FileCode,
  Paperclip,
  Download,
  FileSpreadsheet,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useGetAllUserSubmissions, useListForms, useGetFields } from "~/hooks/api/form";
import { extractRespondentName, parseFileAttachments } from "~/lib/submission-utils";
import {
  exportSubmissionsToCSV,
  exportSubmissionsToXLSX,
  exportSubmissionsToJSON,
} from "~/lib/export-utils";
import { DataState, TableSkeleton, CardListSkeleton } from "~/components/ui/data-state";

interface SubmissionAttachmentValueItem {
  formFieldId?: string;
  label?: string;
  labelKey?: string;
  type?: string;
  value?: string | null;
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
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-accent hover:border-input transition-colors max-w-[170px]"
    >
      {isImg ? (
        <Eye className="size-3 text-muted-foreground shrink-0" />
      ) : (
        <Paperclip className="size-3 text-muted-foreground shrink-0" />
      )}
      <span className="truncate">{firstFile.fileName}</span>
      {extraCount > 0 && <span className="font-mono font-bold text-foreground shrink-0">+{extraCount}</span>}
    </a>
  );
}

export default function GlobalSubmissionsPage() {
  const { forms } = useListForms();

  // Search, Filter, Sort & Pagination State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFormId, setSelectedFormId] = useState<string>("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;
  const formFilter = selectedFormId === "ALL" ? undefined : selectedFormId;
  const { submissions, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading: isSubmissionsLoading, error: submissionsError, refetch } = useGetAllUserSubmissions(formFilter);

  // Selected Form Fields (if single form selected)
  const { fields: selectedFormFields } = useGetFields(selectedFormId !== "ALL" ? selectedFormId : "");

  // Filter & Sort Submissions
  const rows = submissions;
  const api = trpc.useUtils();
  const processRows = (submissions: NonNullable<typeof rows>) => {
    let result = submissions.map((sub) => {
      const respondentName = extractRespondentName(sub.fields, sub.values);
      const submittedDate = sub.createdAt ? new Date(sub.createdAt) : null;
      const relativeTime = submittedDate
        ? formatDistanceToNow(submittedDate, { addSuffix: true })
            .replace("about ", "")
            .replace("less than a minute ago", "Just now")
        : "Recently";

      return {
        ...sub,
        respondentName,
        submittedDate,
        relativeTime,
      };
    });

    // Filter by Form ID
    if (selectedFormId !== "ALL") {
      result = result.filter((sub) => sub.formId === selectedFormId);
    }

    // Search query
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (sub) =>
          sub.respondentName.toLowerCase().includes(q) ||
          sub.formTitle.toLowerCase().includes(q) ||
          (sub.values && sub.values.some((v) => v.value.toLowerCase().includes(q)))
      );
    }

    // Sorting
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
        const page = await api.client.form.getAllUserSubmissions.query({cursor,formId:formFilter});
        all.push(...page.submissions);
        cursor = page.nextCursor ?? undefined;
      } while (cursor);
      const exporters = {CSV:exportSubmissionsToCSV,XLSX:exportSubmissionsToXLSX,JSON:exportSubmissionsToJSON};
      await exporters[format](processRows(all),selectedFormTitle,selectedFormId !== "ALL" ? selectedFormFields : null);
    } catch { toast.error("Export failed. Please try again."); }
  }


  const selectedFormTitle = useMemo(() => {
    if (selectedFormId === "ALL") return "all_submissions";
    const found = forms?.find((f) => f.id === selectedFormId);
    return found?.title || "submissions";
  }, [selectedFormId, forms]);

  // Pagination Logic
  const totalPages = Math.ceil(processedSubmissions.length / pageSize) || 1;
  const paginatedSubmissions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedSubmissions.slice(start, start + pageSize);
  }, [processedSubmissions, currentPage, pageSize]);

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-thin scrollbar-thumb-neutral-800 relative">
      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h1 className="studio-title text-2xl md:text-3xl font-bold tracking-tight text-foreground">Submissions</h1>
          <p className="text-xs md:text-sm text-muted-foreground">
            Review, filter, and export responses across all forms in your workspace.
          </p>
        </div>
      </div>

      {/* Main Table Container & Filter Controls */}
      <div className="relative z-10 rounded-lg border border-border bg-card backdrop-blur-xl p-4 sm:p-6 space-y-4">
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-xl">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Search respondent or form" placeholder="Search respondent or form…"
                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground text-xs h-9 pl-9 rounded-xl focus-visible:border-input focus-visible:ring-0"
              />
            </div>

            {/* Filter by Form Selector */}
            <div className="w-full sm:w-56">
              <Select
                value={selectedFormId}
                onValueChange={(val) => {
                  setSelectedFormId(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-full bg-secondary border-border text-foreground text-xs h-9 px-3 rounded-xl focus:ring-0 focus:border-input">
                  <SelectValue placeholder="Filter by form" />
                </SelectTrigger>
                <SelectContent className="bg-secondary border-border text-foreground rounded-xl backdrop-blur-xl">
                  <SelectItem value="ALL" className="text-xs focus:bg-muted focus:text-foreground">
                    All Forms ({submissions?.length || 0})
                  </SelectItem>
                  {forms?.map((f) => (
                    <SelectItem key={f.id} value={f.id} className="text-xs focus:bg-muted focus:text-foreground">
                      {f.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sort Toggle Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
              className="h-9 px-3 rounded-xl border-border bg-muted text-foreground hover:bg-accent text-xs font-medium cursor-pointer"
            >
              <ArrowUpDown className="size-3.5 mr-1.5 text-muted-foreground" />
              <span>{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
            </Button>

            {/* Export Dropdown Menu */}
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
          emptyTitle={searchQuery || selectedFormId !== "ALL" ? "No matching submissions found" : "No submissions received yet"}
          emptyDescription={
            searchQuery || selectedFormId !== "ALL"
              ? "Try clearing your filters or search keywords."
              : "Submissions will appear here as users complete and submit your published forms."
          }
          loadingComponent={
            <>
              <CardListSkeleton count={4} className="sm:hidden" />
              <TableSkeleton rows={6} cols={5} className="hidden sm:block" />
            </>
          }
        >
          {/* Mobile View: Submission Cards */}
          <div className="block sm:hidden space-y-2.5">
            {paginatedSubmissions.map((sub) => (
              <Link
                key={sub.id}
                href={`/dashboard/submissions/${sub.id}`}
                className="block p-3.5 rounded-xl border border-border bg-background active:bg-secondary transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="size-1.5 rounded-full bg-studio-brand shrink-0" />
                    <span className="text-xs font-semibold text-foreground truncate">{sub.respondentName}</span>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[9px] font-mono border-emerald-500/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 shrink-0"
                  >
                    Received
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono pt-1 border-t border-border">
                  <span className="truncate max-w-[170px] text-foreground font-sans">{sub.formTitle}</span>
                  <span className="text-muted-foreground">{sub.relativeTime}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop View: Table */}
          <div className="hidden sm:block rounded-xl border border-border bg-background overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/60">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-xs font-semibold text-muted-foreground">Respondent Name</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Form Name</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Submitted At</TableHead>
                  <TableHead className="text-xs font-semibold text-muted-foreground">Status</TableHead>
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

                    <TableCell className="text-muted-foreground">
                      <Link
                        href={`/dashboard/forms/${sub.formId}/submissions`}
                        className="hover:underline text-muted-foreground hover:text-foreground"
                      >
                        {sub.formTitle}
                      </Link>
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

        {/* Pagination Controls */}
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
    </div>
  );
}
