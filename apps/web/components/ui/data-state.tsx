import React from "react";
import { AlertCircle, RefreshCw, Inbox, type LucideIcon } from "lucide-react";
import { Button } from "~/components/ui/button";

export interface DataStateProps {
  isLoading?: boolean;
  error?: Error | { message?: string } | string | null;
  onRetry?: () => void;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  emptyIcon?: LucideIcon;
  loadingComponent?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function DataState({
  isLoading,
  error,
  onRetry,
  empty,
  emptyTitle = "No items found",
  emptyDescription = "There are no records to display at this time.",
  emptyAction,
  emptyIcon: EmptyIcon = Inbox,
  loadingComponent,
  children,
  className = "",
}: DataStateProps) {
  // 1. Loading State
  if (isLoading) {
    if (loadingComponent) return <>{loadingComponent}</>;
    return (
      <div className={`p-8 text-center text-xs text-[#626660] animate-pulse bg-[#131618] rounded-2xl border border-[rgba(241,239,234,0.08)] flex flex-col items-center justify-center space-y-3 ${className}`}>
        <div className="size-6 rounded-full border-2 border-[rgba(241,239,234,0.15)] border-t-[#F1EFEA] animate-spin" />
        <p className="font-mono text-[11px] text-[#9A9D96]">Loading data...</p>
      </div>
    );
  }

  // 2. Error State (With Retry Recovery)
  if (error) {
    const errorMessage =
      typeof error === "string"
        ? error
        : error instanceof Error
        ? error.message
        : error && typeof error === "object" && "message" in error && typeof error.message === "string"
        ? error.message
        : "Failed to load data from server.";

    return (
      <div className={`p-8 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-center space-y-3.5 backdrop-blur-xl ${className}`}>
        <div className="size-10 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
          <AlertCircle className="size-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#F1EFEA]">Unable to Load Data</h3>
          <p className="text-xs text-[#9A9D96] max-w-sm mx-auto">{errorMessage}</p>
        </div>
        {onRetry && (
          <Button
            size="sm"
            onClick={onRetry}
            className="h-8 px-3.5 rounded-xl bg-[#22272B] hover:bg-[#2A3035] text-[#F1EFEA] border border-[rgba(241,239,234,0.12)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw className="size-3.5 text-[#9A9D96]" />
            <span>Try Again</span>
          </Button>
        )}
      </div>
    );
  }

  // 3. Empty State
  if (empty) {
    return (
      <div className={`p-8 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618] text-center space-y-3.5 backdrop-blur-xl ${className}`}>
        <div className="size-10 rounded-full bg-[#1A1E21] border border-[rgba(241,239,234,0.08)] flex items-center justify-center mx-auto text-[#626660]">
          <EmptyIcon className="size-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#F1EFEA]">{emptyTitle}</h3>
          <p className="text-xs text-[#9A9D96] max-w-sm mx-auto">{emptyDescription}</p>
        </div>
        {emptyAction && <div className="pt-1">{emptyAction}</div>}
      </div>
    );
  }

  // 4. Loaded Data Content
  return <>{children}</>;
}

export function TableSkeleton({
  rows = 5,
  cols = 5,
  className = "",
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] overflow-hidden ${className}`}>
      {/* Header Row */}
      <div className="h-10 bg-[#1A1E21]/60 border-b border-[rgba(241,239,234,0.07)] px-4 flex items-center gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div
            key={i}
            className="h-3 rounded-md bg-[rgba(241,239,234,0.08)] animate-pulse"
            style={{ width: i === 0 ? "35%" : i === cols - 1 ? "15%" : "20%" }}
          />
        ))}
      </div>
      {/* Body Rows */}
      <div className="divide-y divide-[rgba(241,239,234,0.07)]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="h-14 px-4 flex items-center gap-4 animate-pulse">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="h-3.5 rounded-md bg-[rgba(241,239,234,0.05)]"
                style={{ width: c === 0 ? "35%" : c === cols - 1 ? "15%" : "20%" }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardListSkeleton({
  count = 4,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-4 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-4 w-40 rounded-md bg-[rgba(241,239,234,0.08)]" />
            <div className="h-4 w-16 rounded-full bg-[rgba(241,239,234,0.06)]" />
          </div>
          <div className="h-3 w-3/4 rounded-md bg-[rgba(241,239,234,0.04)]" />
          <div className="flex items-center justify-between pt-2 border-t border-[rgba(241,239,234,0.07)]">
            <div className="h-3 w-20 rounded-md bg-[rgba(241,239,234,0.05)]" />
            <div className="h-6 w-24 rounded-lg bg-[rgba(241,239,234,0.06)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
