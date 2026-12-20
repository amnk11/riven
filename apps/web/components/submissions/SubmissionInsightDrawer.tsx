import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";
import { Button } from "~/components/ui/button";
import { format } from "date-fns";
import { ShieldAlert, Activity, Hash, Brain, RefreshCw, FileText, Loader2 } from "lucide-react";
import { SentimentBadge } from "./SentimentBadge";
import { useAnalyzeSubmission, useGetSubmissionInsight } from "~/hooks/api/ai";
import { toast } from "sonner";

export interface SubmissionInsightRecord {
  id?: string;
  submissionId?: string;
  formId?: string;
  isSpam?: boolean;
  spamReason?: string | null;
  sentiment?: "POSITIVE" | "NEGATIVE" | "NEUTRAL" | string;
  sentimentScore?: number | null;
  leadScore?: number | null;
  summary?: string;
  keyTags?: string[] | null;
  tags?: string[] | null;
  suggestedAction?: string | null;
  createdAt?: string | Date | null;
}

export interface SubmissionValueRecord {
  label?: string;
  value?: string | number | boolean | null;
}

export interface SubmissionDrawerItem {
  id: string;
  respondentName?: string;
  createdAt?: string | Date | null;
  submittedDate?: string | Date | null;
  aiData?: SubmissionInsightRecord | null;
  insight?: SubmissionInsightRecord | null;
  values?: SubmissionValueRecord[] | null;
}

interface SubmissionInsightDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  submission: SubmissionDrawerItem | null;
}

export function SubmissionInsightDrawer({ open, onOpenChange, submission }: SubmissionInsightDrawerProps) {
  const [localInsight, setLocalInsight] = useState<SubmissionInsightRecord | null>(null);
  
  const { data: insightData, isLoading: isFetchingInsight } = useGetSubmissionInsight(
    submission?.id,
    { enabled: open && !!submission?.id && !submission?.aiData && !submission?.insight }
  );

  const { mutate: analyze, isPending: isAnalyzing } = useAnalyzeSubmission();

  useEffect(() => {
    setLocalInsight(null);
  }, [submission?.id]);

  if (!submission) return null;

  const currentInsight = localInsight || submission.aiData || submission.insight || insightData?.insight;
  const isSpam = currentInsight?.isSpam;

  const handleAnalyze = () => {
    analyze(
      { submissionId: submission.id },
      {
        onSuccess: (data) => {
          setLocalInsight(data.insight);
          toast.success("Submission analyzed successfully!");
        },
        onError: (err) => {
          toast.error(err.message || "Failed to analyze submission");
        },
      }
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-background border-border text-foreground w-full sm:max-w-md md:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-xl text-foreground flex items-center gap-2">
            <Brain className="h-5 w-5 text-indigo-700 dark:text-indigo-400" />
            AI Submission Profile
          </SheetTitle>
          <div className="text-sm text-muted-foreground">
            {submission.respondentName ? `${submission.respondentName} • ` : ""}
            {format(new Date(submission.createdAt || submission.submittedDate || Date.now()), "PPpp")}
          </div>
        </SheetHeader>

        {isFetchingInsight ? (
          <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3">
            <Loader2 className="h-6 w-6 text-indigo-700 dark:text-indigo-400 animate-spin mx-auto" />
            <p className="text-xs text-muted-foreground font-mono">Loading insights...</p>
          </div>
        ) : !currentInsight ? (
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto mb-3">
              <FileText className="h-5 w-5 text-indigo-700 dark:text-indigo-400" />
            </div>
            <h4 className="text-base font-medium text-foreground mb-1">No AI Analysis Yet</h4>
            <p className="text-xs text-muted-foreground mb-4">
              Analyze this individual response for sentiment, executive summary, lead scoring, and spam detection.
            </p>
            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-9 px-4 rounded-lg"
            >
              {isAnalyzing ? (
                <RefreshCw className="mr-2 h-3.5 w-3.5 animate-spin" />
              ) : null}
              {isAnalyzing ? "Analyzing Response..." : "Analyze Response"}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Spam Warning */}
            {isSpam && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex gap-3">
                <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Potential Spam Detected</h4>
                  <p className="text-sm text-rose-700 dark:text-rose-300/80 mt-1">{currentInsight.spamReason || "This submission exhibits characteristics of spam."}</p>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-card border border-border rounded-lg p-4">
                <div className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wider">Sentiment</div>
                <SentimentBadge sentiment={currentInsight.sentiment || "NEUTRAL"} score={currentInsight.sentimentScore} />
              </div>
              
              <div className="bg-card border border-border rounded-lg p-4">
                <div className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" /> Lead Score
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-foreground">{currentInsight.leadScore || 0}</span>
                  <span className="text-sm text-muted-foreground mb-1">/ 100</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${currentInsight.leadScore || 0}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Executive Summary</h3>
              <div className="bg-card border border-border rounded-lg p-4 text-sm text-muted-foreground leading-relaxed">
                {currentInsight.summary || "No summary available."}
              </div>
            </div>

            {/* Tags */}
            {(() => {
              const tagsList = currentInsight.keyTags;
              if (!tagsList || tagsList.length === 0) return null;
              return (
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
                    <Hash className="h-4 w-4 text-muted-foreground" /> Key Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {tagsList.map((tag: string, i: number) => (
                      <span key={i} className="inline-flex items-center bg-secondary border border-border rounded-md px-2.5 py-1 text-xs text-foreground">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Submission Answers Review */}
            {submission.values && submission.values.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Submitted Answers</h3>
                <div className="space-y-2">
                  {submission.values.map((v: SubmissionValueRecord, i: number) => (
                    <div key={i} className="bg-card border border-border rounded-lg p-3">
                      <div className="text-xs text-muted-foreground mb-1">{v.label || `Question #${i + 1}`}</div>
                      <div className="text-sm text-foreground">{v.value || "—"}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
