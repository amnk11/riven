import { BarChart3, RefreshCw, ChevronDown, ChevronUp, Lightbulb, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import { useGetFormDigest, useGenerateFormDigest } from "~/hooks/api/ai";
import { Skeleton } from "~/components/ui/skeleton";

interface FormExecutiveDigestProps {
  formId: string;
}

export interface FormThemeItem {
  theme?: string;
  name?: string;
  count?: number;
  sentiment?: "POSITIVE" | "NEGATIVE" | "NEUTRAL" | string;
}

export interface FormDigestData {
  formId?: string;
  totalAnalyzed?: number;
  overallSentiment?: "POSITIVE" | "NEGATIVE" | "NEUTRAL" | string;
  positivePercent?: string | number;
  neutralPercent?: string | number;
  negativePercent?: string | number;
  executiveSummary?: string;
  keyThemes?: FormThemeItem[];
  topRequests?: Array<{ request?: string; count?: number } | string>;
  painPoints?: Array<{ painPoint?: string; severity?: string } | string>;
  recommendedActions?: Array<{ action?: string; impact?: string } | string>;
  generatedAt?: string | Date;
}

export function FormExecutiveDigest({ formId }: FormExecutiveDigestProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const { data: digestRes, isLoading, isError: digestUnavailable, refetch, isFetching } = useGetFormDigest(formId);
  const { mutate: generateDigest, isPending: isGenerating, jobStatus, isError } = useGenerateFormDigest(formId);

  const handleGenerate = () => {
    generateDigest({ formId });
  };

  if (digestUnavailable) {
    return (
      <Card className="mb-6 flex flex-row items-center justify-between gap-4 p-5">
        <p role="status" className="text-sm text-muted-foreground">
          The AI summary is temporarily unavailable.
        </p>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  if (isLoading) {
    return <Skeleton aria-label="Loading summary" className="mb-6 h-36 sm:h-24" />;
  }

  const digestData: FormDigestData | undefined =
    digestRes && typeof digestRes === "object" && "digest" in digestRes
      ? (digestRes.digest as FormDigestData)
      : (digestRes as FormDigestData | undefined);

  if (!digestData || !digestData.executiveSummary) {
    return (
      <Card className="mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-medium tracking-tight">Summarize responses</h3>
          <p className="text-sm text-muted-foreground">
            Find common themes and sentiment across submissions.
          </p>
          {(jobStatus === "failed" || isError) && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">
              Digest generation failed. You can retry it.
            </p>
          )}
        </div>
        <Button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {isGenerating ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <BarChart3 className="mr-2 h-4 w-4" />
          )}
          {isGenerating ? "Generating digest…" : "Generate AI Digest"}
        </Button>
      </Card>
    );
  }

  const {
    totalAnalyzed = 0,
    positivePercent = "0",
    neutralPercent = "0",
    negativePercent = "0",
    executiveSummary = "",
    keyThemes = [],
    topRequests = [],
    recommendedActions = [],
  } = digestData;

  const posPct = Math.round(parseFloat(String(positivePercent)) || 0);
  const neuPct = Math.round(parseFloat(String(neutralPercent)) || 0);
  const negPct = Math.round(parseFloat(String(negativePercent)) || 0);

  return (
    <Card className="bg-card border-border mb-6 overflow-hidden">
      {(jobStatus === "failed" || isError) && <p role="alert" className="px-4 py-2 text-sm text-rose-700 dark:text-rose-300">Digest refresh failed. You can retry it.</p>}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-500/10 p-1.5 rounded-md">
            <BarChart3 className="h-4 w-4 text-indigo-700 dark:text-indigo-400" />
          </div>
          <h2 className="text-sm font-semibold text-foreground">
            AI Executive Digest <span className="text-muted-foreground font-normal ml-2">({totalAnalyzed} analyzed)</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="text-muted-foreground hover:text-foreground h-8 px-2"
          >
            <RefreshCw className={cn("h-4 w-4", isGenerating && "animate-spin")} />
            <span className="sr-only">Refresh</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-muted-foreground hover:text-foreground h-8 px-2"
          >
            {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="p-6">
          {/* Sentiment Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs mb-2 font-medium">
              <span className="text-emerald-700 dark:text-emerald-400">Positive ({posPct}%)</span>
              <span className="text-amber-700 dark:text-amber-400">Neutral ({neuPct}%)</span>
              <span className="text-rose-700 dark:text-rose-400">Negative ({negPct}%)</span>
            </div>
            <div className="h-2 w-full flex rounded-full overflow-hidden bg-secondary">
              <div style={{ width: `${posPct}%` }} className="bg-emerald-500" />
              <div style={{ width: `${neuPct}%` }} className="bg-amber-500" />
              <div style={{ width: `${negPct}%` }} className="bg-rose-500" />
            </div>
          </div>

          <div className="mb-8 text-sm text-foreground leading-relaxed">
            {executiveSummary}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Key Themes</h4>
              <div className="flex flex-wrap gap-2">
                {keyThemes.map((item: FormThemeItem, i: number) => {
                  const themeName = item.theme || item.name || "Theme";
                  const count = item.count || 1;
                  const themeSentiment = item.sentiment || "NEUTRAL";
                  return (
                    <div key={i} className="inline-flex items-center gap-1.5 bg-secondary border border-border rounded-full px-2.5 py-1 text-xs text-foreground">
                      <span className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        themeSentiment === "POSITIVE" ? "bg-emerald-400" :
                        themeSentiment === "NEGATIVE" ? "bg-rose-400" : "bg-amber-400"
                      )} />
                      {themeName} <span className="text-muted-foreground">({count})</span>
                    </div>
                  );
                })}
                {keyThemes.length === 0 && <span className="text-muted-foreground text-sm">No themes detected.</span>}
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                <Lightbulb className="h-3.5 w-3.5" /> Top Requests & Feedback
              </h4>
              <ul className="space-y-2 text-sm text-foreground">
                {topRequests.map((req, i: number) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span>{typeof req === "string" ? req : req.request || ""}</span>
                  </li>
                ))}
                {topRequests.length === 0 && <span className="text-muted-foreground">No requests highlighted.</span>}
              </ul>
            </div>

            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                <CheckCircle className="h-3.5 w-3.5" /> Actionable Recommendations
              </h4>
              <ul className="space-y-2 text-sm text-foreground">
                {recommendedActions.map((rec, i: number) => (
                  <li key={i} className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{typeof rec === "string" ? rec : rec.action || ""}</span>
                  </li>
                ))}
                {recommendedActions.length === 0 && <span className="text-muted-foreground">No recommendations at this time.</span>}
              </ul>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
