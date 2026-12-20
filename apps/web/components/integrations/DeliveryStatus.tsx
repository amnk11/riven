"use client"

import * as React from "react"
import { AlertCircle, CheckCircle2, Clock, XCircle, RefreshCw, ServerCrash } from "lucide-react"
import { useGetDeliveryStatus } from "~/hooks/api/integration"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Button } from "~/components/ui/button"

export function DeliveryStatus({ formId }: { formId: string }) {
  const { deliveryStatus, isLoading, isError, refetch, isFetching } = useGetDeliveryStatus(formId)

  if (isLoading) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="flex items-center justify-center py-10 text-sm text-muted-foreground">
          Loading delivery status...
        </CardContent>
      </Card>
    )
  }

  if (isError || !deliveryStatus) {
    return null
  }

  const { total, succeeded, failed, pending, reauthRequired, recentFailures } = deliveryStatus

  if (total === 0) {
    return null // Don't show anything if no deliveries have been attempted yet
  }

  const hasIssues = failed > 0 || reauthRequired > 0

  return (
    <Card className={`border-border shadow-sm ${hasIssues ? 'bg-rose-950/10' : 'bg-card'}`}>
      <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
        <CardTitle className="text-lg font-semibold tracking-tight text-foreground">Delivery Health</CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => refetch()} 
          disabled={isFetching}
          className="text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
          <span className="sr-only">Refresh</span>
        </Button>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        
        {/* Metric Summary */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Total Syncs</p>
            <p className="text-2xl font-bold text-foreground">{total}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Succeeded</p>
            <p className="flex items-center gap-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-5" />
              {succeeded}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Failed</p>
            <p className={`flex items-center gap-2 text-2xl font-bold ${failed > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-foreground'}`}>
              <XCircle className="size-5" />
              {failed}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Pending / Retrying</p>
            <p className="flex items-center gap-2 text-2xl font-bold text-amber-700 dark:text-amber-400">
              <Clock className="size-5" />
              {pending}
            </p>
          </div>
        </div>

        {/* Reauth Warning */}
        {reauthRequired > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-500/10 p-4">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <h4 className="text-sm font-medium text-amber-700 dark:text-amber-400">Authentication Expired</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {reauthRequired} submissions failed because the Google connection needs to be re-authenticated. Please disconnect and reconnect your Google account above.
              </p>
            </div>
          </div>
        )}

        {/* Recent Failures List */}
        {recentFailures.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-foreground">Recent Errors</h4>
            <div className="space-y-2">
              {recentFailures.map((failure) => (
                <div key={failure.id} className="flex items-start gap-3 rounded-lg border border-border bg-background p-3">
                  <ServerCrash className="mt-0.5 size-4 shrink-0 text-rose-700 dark:text-rose-400" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-foreground">
                        Submission <span className="font-mono text-foreground/60">{failure.submissionId.slice(0, 8)}...</span>
                      </p>
                      {failure.createdAt && (
                        <p className="text-[10px] text-muted-foreground">
                          {new Date(failure.createdAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                    <p className="truncate text-xs text-rose-700 dark:text-rose-400">
                      {typeof failure.lastError === 'string' 
                        ? failure.lastError 
                        : JSON.stringify(failure.lastError)}
                    </p>
                    {failure.attemptCount > 1 && (
                      <p className="text-[10px] text-muted-foreground">Failed after {failure.attemptCount} attempts</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  )
}
