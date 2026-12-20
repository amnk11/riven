import { cn } from "~/lib/utils";

interface SentimentBadgeProps {
  sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE" | string;
  score?: number | string | null;
  className?: string;
}

export function SentimentBadge({ sentiment, score, className }: SentimentBadgeProps) {
  const normalized = sentiment.toUpperCase();

  let colorClasses = "";
  let dotClasses = "";

  if (normalized === "POSITIVE") {
    colorClasses = "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
    dotClasses = "bg-emerald-400";
  } else if (normalized === "NEGATIVE") {
    colorClasses = "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
    dotClasses = "bg-rose-400";
  } else {
    colorClasses = "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20";
    dotClasses = "bg-amber-400";
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        colorClasses,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dotClasses)} />
      <span>{sentiment.charAt(0).toUpperCase() + sentiment.slice(1).toLowerCase()}</span>
      {score !== undefined && score !== null && (
        <span className="opacity-70 border-l border-current pl-2 ml-0.5">
          {score}
        </span>
      )}
    </div>
  );
}
