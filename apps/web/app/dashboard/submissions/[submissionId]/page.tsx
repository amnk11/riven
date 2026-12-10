"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  FileText,
  CheckCircle2,
  ExternalLink,
  Paperclip,
  Star,
  Brain,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { useGetSubmissionById } from "~/hooks/api/form";
import { extractRespondentName, parseFileAttachments, formatBytes } from "~/lib/submission-utils";
import { MobilePageHeader } from "~/components/layout/MobilePageHeader";
import { SubmissionInsightDrawer } from "~/components/submissions/SubmissionInsightDrawer";
import { DataState } from "~/components/ui/data-state";

export default function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ submissionId: string }>;
}) {
  const resolvedParams = use(params);
  const submissionId = resolvedParams.submissionId;

  const [isInsightOpen, setIsInsightOpen] = useState(false);
  const { submission, isLoading, error, refetch } = useGetSubmissionById(submissionId);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0D0F10] text-[#F1EFEA] p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-thin scrollbar-thumb-neutral-800 relative">
      <DataState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        empty={!isLoading && !error && !submission}
        emptyTitle="Submission Not Found"
        emptyDescription="The submission you are looking for does not exist or may have been deleted."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            className="border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#F1EFEA] hover:bg-[#22272B] text-xs cursor-pointer inline-flex items-center gap-1.5"
            asChild
          >
            <Link href="/dashboard/submissions">
              <ArrowLeft className="size-3.5" />
              <span>Back to Submissions</span>
            </Link>
          </Button>
        }
        loadingComponent={
          <div className="space-y-6 max-w-4xl mx-auto animate-pulse">
            <div className="h-10 w-48 rounded-xl bg-[rgba(241,239,234,0.08)]" />
            <div className="h-28 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618]" />
            <div className="h-64 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618]" />
          </div>
        }
      >
        {submission && (() => {
          const respondentName = extractRespondentName(submission.fields, submission.values);
          const valueMap = new Map<string, string>();
          if (submission.values) {
            submission.values.forEach((v) => valueMap.set(v.formFieldId, v.value));
          }

          const submittedDate = submission.createdAt ? new Date(submission.createdAt) : null;
          const relativeTime = submittedDate
            ? formatDistanceToNow(submittedDate, { addSuffix: true })
            : "Recently";
          const formattedFullDate = submittedDate ? submittedDate.toLocaleString() : "Unknown date";

          return (
            <>
      {/* Standardized Mobile Page Header */}
      <MobilePageHeader
        title={respondentName}
        subtitle={submission.formTitle}
        parentContext={{
          label: "Submissions",
          href: "/dashboard/submissions",
        }}
        badge={
          <Badge
            variant="outline"
            className="text-[9px] font-mono border-emerald-500/30 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full"
          >
            Received
          </Badge>
        }
        actions={
          <Button
            size="sm"
            onClick={() => setIsInsightOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8 px-2.5 rounded-xl cursor-pointer"
          >
            <Brain className="size-3.5 mr-1" />
            AI Insight
          </Button>
        }
      />

      {/* Desktop Top Header & Breadcrumb */}
      <div className="hidden lg:block relative z-10 space-y-4 border-b border-[rgba(241,239,234,0.07)] pb-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#131618] text-[#F1EFEA] hover:bg-[#1A1E21] text-xs cursor-pointer"
            asChild
          >
            <Link href="/dashboard/submissions">
              <ArrowLeft className="size-3.5 mr-1.5 text-[#9A9D96]" />
              <span>Back</span>
            </Link>
          </Button>

          <div className="h-4 w-px bg-[rgba(241,239,234,0.08)]" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#131618] text-xs text-[#F1EFEA] backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[#D83A1E]" />
            <span>Submission Entry</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#F1EFEA] flex items-center gap-2">
              <span>{respondentName}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9A9D96]">
              <span>Form:</span>
              <Link
                href={`/dashboard/forms/${submission.formId}/submissions`}
                className="text-[#F1EFEA] hover:underline font-medium flex items-center gap-1"
              >
                <span>{submission.formTitle}</span>
                <ExternalLink className="size-3" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={() => setIsInsightOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8 px-3 rounded-xl cursor-pointer"
            >
              <Brain className="size-3.5 mr-1.5" />
              AI Insight
            </Button>

            <Badge
              variant="outline"
              className="text-xs font-mono border-emerald-500/30 text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full"
            >
              <CheckCircle2 className="size-3 mr-1.5 text-emerald-400" />
              Received
            </Badge>

            <div className="text-right text-xs text-[#9A9D96] font-mono">
              <div className="text-[#F1EFEA] font-medium">{relativeTime}</div>
              <div className="text-[10px] text-[#626660]">{formattedFullDate}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Form Responses Grid */}
      <div className="relative z-10 space-y-4 max-w-4xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-[#9A9D96]" />
            <h3 className="text-sm font-semibold text-[#F1EFEA]">Field Responses</h3>
          </div>
          <span className="text-xs text-[#626660] font-mono">
            {submission.fields?.length || 0} questions
          </span>
        </div>

        <div className="rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] backdrop-blur-xl divide-y divide-[rgba(241,239,234,0.07)] overflow-hidden shadow-xl">
          {submission.fields && submission.fields.length > 0 ? (
            submission.fields.map((field) => {
              const val = valueMap.get(field.id);
              const parsedFiles = parseFileAttachments(val);

              return (
                <div key={field.id} className="p-4 sm:p-5 space-y-2 text-left">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#F1EFEA]">
                      {field.label}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono text-[#9A9D96] border-[rgba(241,239,234,0.08)] bg-[#22272B] uppercase"
                    >
                      {field.type}
                    </Badge>
                  </div>

                  {parsedFiles.length > 0 ? (
                    <div className="flex flex-wrap gap-3 pt-1.5">
                      {parsedFiles.map((file, i) => {
                        const isImg =
                          file.mimeType?.startsWith("image/") ||
                          /\.(png|jpe?g|webp|gif|svg)$/i.test(file.fileName);

                        return (
                          <div
                            key={i}
                            className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200/10 bg-[#1A1E21] hover:bg-[#22272B] transition-all group max-w-sm"
                          >
                            {isImg ? (
                              <Image
                                src={file.fileUrl}
                                alt={file.fileName}
                                width={48}
                                height={48}
                                unoptimized
                                className="size-12 rounded-lg object-cover border border-white/10 shrink-0"
                              />
                            ) : (
                              <div className="size-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                                <Paperclip className="size-4 text-blue-400" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#F1EFEA] truncate">
                                {file.fileName}
                              </p>
                              {file.fileSize && (
                                <p className="text-[10px] text-[#9A9D96] font-mono">
                                  {formatBytes(file.fileSize)}
                                </p>
                              )}
                            </div>

                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300 hover:bg-blue-500/25 text-xs font-medium inline-flex items-center gap-1 shrink-0"
                            >
                              <span>View</span>
                              <ExternalLink className="size-3" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  ) : field.type === "RATING" && val ? (
                    <div className="flex items-center gap-1.5 pt-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`size-4 ${
                            star <= Number(val)
                              ? "fill-amber-400 text-amber-400"
                              : "text-neutral-700"
                          }`}
                        />
                      ))}
                      <span className="text-xs font-mono text-[#9A9D96] ml-2">({val}/5)</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#F1EFEA] bg-[#1A1E21] border border-[rgba(241,239,234,0.08)] rounded-xl p-3 leading-relaxed whitespace-pre-wrap font-sans">
                      {(() => {
                        if (!val) return <span className="text-[#626660] italic">No answer provided</span>;
                        if ((val.startsWith("[") && val.endsWith("]")) || (val.startsWith("{") && val.endsWith("}"))) {
                          try {
                            const parsed = JSON.parse(val);
                            if (Array.isArray(parsed)) {
                              return (
                                <div className="flex flex-wrap gap-1.5">
                                  {parsed.map((item, idx) => (
                                    <Badge key={idx} variant="secondary" className="text-xs bg-[#22272B] text-[#F1EFEA] border-[rgba(241,239,234,0.08)]">
                                      {typeof item === "object" && item !== null ? item.fileName || item.fileUrl || JSON.stringify(item) : String(item)}
                                    </Badge>
                                  ))}
                                </div>
                              );
                            }
                          } catch {
                            // Fallback to raw string if JSON parse fails
                          }
                        }
                        return <span>{val}</span>;
                      })()}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-[#626660]">
              No field responses recorded for this submission entry.
            </div>
          )}
        </div>
      </div>
            </>
          );
        })()}
      </DataState>

      {submission && (
        <SubmissionInsightDrawer
          open={isInsightOpen}
          onOpenChange={setIsInsightOpen}
          submission={submission}
        />
      )}
    </div>
  );
}
