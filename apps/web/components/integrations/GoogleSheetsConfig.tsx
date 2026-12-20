"use client"

import * as React from "react"
import { toast } from "sonner"
import { AlertCircle, Check, ChevronDown, ExternalLink, FileSpreadsheet, Loader2, RefreshCw, Sparkles } from "lucide-react"
import { useCreateGoogleSpreadsheet, useGetGoogleSheetHeaders, useGetGoogleWorksheets, useUpdateGoogleSheetsConfig } from "~/hooks/api/integration"
import { useGetFields } from "~/hooks/api/form"
import { Button } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "~/components/ui/collapsible"
import { Label } from "~/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select"
import { Switch } from "~/components/ui/switch"

interface GoogleSheetsConfigProps { formId: string; formTitle?: string; connectionId: string; initialConfig?: unknown; initialIsActive?: boolean }
interface ConfigState { spreadsheetId: string; worksheetId: string; worksheetName: string; fieldMapping: Record<string, string> }
type SavedConfig = { spreadsheetId?: string; sheetId?: number; sheetName?: string; worksheetId?: string; worksheetName?: string; fieldMapping?: Array<{ formFieldId: string; columnHeader: string }> | Record<string, string> }

function toConfigState(initialConfig?: unknown): ConfigState {
  const saved = (initialConfig ?? {}) as SavedConfig
  const fieldMapping = Array.isArray(saved.fieldMapping) ? Object.fromEntries(saved.fieldMapping.map(({ formFieldId, columnHeader }) => [formFieldId, columnHeader])) : saved.fieldMapping ?? {}
  return { spreadsheetId: saved.spreadsheetId ?? "", worksheetId: saved.sheetId?.toString() ?? saved.worksheetId ?? "", worksheetName: saved.sheetName ?? saved.worksheetName ?? "", fieldMapping }
}

function errorCopy(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : ""
  if (/auth|unauthenticated|401|token/i.test(message)) return "Google connection expired. Please reconnect your Google account."
  if (/permission|403|access denied/i.test(message)) return "Permission denied. Check that the connected Google account can access Sheets, or try reconnecting."
  if (/not found|404/i.test(message)) return "Spreadsheet not found. Please try again."
  return fallback
}

export function GoogleSheetsConfig({ formId, formTitle, connectionId, initialConfig, initialIsActive = true }: GoogleSheetsConfigProps) {
  const initialState = React.useMemo(() => toConfigState(initialConfig), [initialConfig])
  const [config, setConfig] = React.useState(initialState)
  const [isActive, setIsActive] = React.useState(initialIsActive)
  const [isConfiguring, setIsConfiguring] = React.useState(!initialState.spreadsheetId || !initialState.worksheetId)
  const [isAdvancedOpen, setIsAdvancedOpen] = React.useState(false)

  React.useEffect(() => { 
    const next = toConfigState(initialConfig); 
    setConfig(next); 
    setIsActive(initialIsActive); 
  }, [initialConfig, initialIsActive])

  const { worksheets, isLoading: isLoadingWorksheets, error: worksheetsError, refetch: refetchWorksheets } = useGetGoogleWorksheets(connectionId, config.spreadsheetId, { enabled: !!config.spreadsheetId })
  const { headers, isLoading: isLoadingHeaders, error: headersError, refetch: refetchHeaders } = useGetGoogleSheetHeaders(connectionId, config.spreadsheetId, Number(config.worksheetId), { enabled: !!config.spreadsheetId && !!config.worksheetId })
  const { fields, isLoading: isLoadingFields } = useGetFields(formId)
  const { updateGoogleSheetsConfigAsync, status: saveStatus } = useUpdateGoogleSheetsConfig(formId)
  const { createGoogleSpreadsheetAsync, isPending: isCreating } = useCreateGoogleSpreadsheet()
  const isSaving = saveStatus === "pending"
  const hasMapping = Object.values(config.fieldMapping).some((columnHeader) => columnHeader.trim())
  const isConfigured = !!config.spreadsheetId && !!config.worksheetId && hasMapping

  const handleAutoCreate = async () => {
    if (!fields?.length) return
    try {
      const fieldHeaders = fields.map((field) => field.label?.trim() || "Untitled Field")
      const result = await createGoogleSpreadsheetAsync({
        connectionId,
        title: formTitle ? `${formTitle} - Responses` : "Riven Responses",
        headers: ["Submission ID", "Submitted At", ...fieldHeaders]
      })
      const fieldMapping: Record<string, string> = Object.fromEntries(
        fields.map((field) => [field.id, field.label?.trim() || "Untitled Field"])
      )
      setConfig({ spreadsheetId: result.spreadsheetId, worksheetId: result.sheetId?.toString() ?? "0", worksheetName: "Form Responses", fieldMapping })
      toast.success("New Google Sheet created", { description: "Your form fields are ready to save." })
    } catch (error) { toast.error("Couldn’t create a Google Sheet", { description: errorCopy(error, "Please try again.") }) }
  }

  const handleWorksheetChange = (worksheetId: string) => {
    const worksheet = worksheets?.find((sheet) => sheet.sheetId.toString() === worksheetId)
    setConfig((current) => ({ ...current, worksheetId, worksheetName: worksheet?.title ?? "", fieldMapping: {} }))
  }

  const handleSave = async () => {
    if (!isConfigured || isSaving) return
    try {
      await updateGoogleSheetsConfigAsync({ formId, connectionId, config: { version: 1, spreadsheetId: config.spreadsheetId, sheetId: Number(config.worksheetId), sheetName: config.worksheetName, fieldMapping: Object.entries(config.fieldMapping).filter(([, columnHeader]) => columnHeader.trim()).map(([formFieldId, columnHeader]) => ({ formFieldId, columnHeader })), includeSubmissionId: true, includeTimestamp: true }, isActive })
      setIsConfiguring(false)
      toast.success("Changes saved", { description: "New form responses will use this destination." })
    } catch (error) { toast.error("Couldn’t save your changes", { description: errorCopy(error, "Check your choices and try again.") }) }
  }

  if (isConfigured && !isConfiguring) {
    return <ConfiguredSummary config={config} onConfigure={() => setIsConfiguring(true)} fields={fields} />
  }

  return <Card className="border-border bg-card shadow-sm"><CardContent className="space-y-7 p-5 sm:p-7">
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between"><div className="space-y-1"><h2 className="text-lg font-semibold tracking-tight text-foreground">Connect Google Sheets</h2><p className="max-w-lg text-sm leading-6 text-muted-foreground">Choose where responses from this form should go.</p></div><div className="flex items-center gap-2"><Label htmlFor="integration-active" className="text-xs text-muted-foreground">Send responses</Label><Switch id="integration-active" checked={isActive} onCheckedChange={setIsActive} aria-label="Send responses to Google Sheets" /></div></div>
    
    <section className="rounded-lg border border-border bg-secondary p-5 sm:p-6"><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="space-y-2"><div className="flex size-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"><FileSpreadsheet className="size-5" /></div><div><h3 className="font-semibold text-foreground">Create a new Google Sheet</h3><p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">Riven will create and prepare a sheet for this form automatically.</p></div></div><Button className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleAutoCreate} disabled={isCreating || !fields?.length || (!!config.spreadsheetId && !isConfigured)}>{isCreating ? <Loader2 className="animate-spin" /> : <Sparkles />}{isCreating ? "Creating sheet…" : "Create & connect"}</Button></div>{!isLoadingFields && !fields?.length && <p className="mt-4 text-xs text-muted-foreground">Add a field to your form before creating a response sheet.</p>}</section>
    
    {config.spreadsheetId && <section className="space-y-4">
      <div className="space-y-2"><div className="flex items-center justify-between gap-3"><Label htmlFor="worksheet">Worksheet</Label>{isLoadingWorksheets && <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 className="size-3 animate-spin" /> Loading worksheets…</span>}</div>{worksheetsError ? <InlineIssue title="Couldn't load worksheets" description={errorCopy(worksheetsError, "Please try again.")} onRetry={() => refetchWorksheets()} /> : !isLoadingWorksheets && worksheets?.length === 0 ? <InlineIssue title="No worksheets found" description="Create a worksheet in Google Sheets and try again." onRetry={() => refetchWorksheets()} /> : <Select value={config.worksheetId} onValueChange={handleWorksheetChange} disabled={isLoadingWorksheets || !worksheets?.length}><SelectTrigger id="worksheet" className="w-full bg-background border-border text-foreground"><SelectValue placeholder={isLoadingWorksheets ? "Loading worksheets…" : "Select a worksheet"} /></SelectTrigger><SelectContent>{worksheets?.map((sheet) => <SelectItem key={sheet.sheetId} value={sheet.sheetId.toString()}>{sheet.title}</SelectItem>)}</SelectContent></Select>}</div>
    </section>}
    
    {config.worksheetName && <MappingSection fields={fields} isLoadingFields={isLoadingFields} headers={headers} isLoadingHeaders={isLoadingHeaders} headersError={headersError} refetchHeaders={refetchHeaders} mapping={config.fieldMapping} onChange={(fieldId, columnHeader) => setConfig((current) => ({ ...current, fieldMapping: { ...current.fieldMapping, [fieldId]: columnHeader } }))} isOpen={isAdvancedOpen} onOpenChange={setIsAdvancedOpen} />}
    
    <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between"><div className="text-xs text-muted-foreground" aria-live="polite">{!hasMapping && config.worksheetName ? "Map at least one response field before saving." : null}</div><Button variant="ghost" className="text-muted-foreground hover:text-foreground" onClick={() => isConfigured && setIsConfiguring(false)} disabled={!isConfigured || isSaving}>Cancel</Button><Button onClick={handleSave} disabled={!isConfigured || isSaving}>{isSaving ? <Loader2 className="animate-spin" /> : <Check />}{isSaving ? "Saving…" : "Save changes"}</Button></div>
  </CardContent></Card>
}

function ConfiguredSummary({ config, onConfigure, fields }: { config: ConfigState; onConfigure: () => void, fields: Array<{ id: string; label: string }> | undefined }) {
  const isDrifting = fields && fields.some(f => !(f.id in config.fieldMapping))
  
  return <Card className="border-border bg-card shadow-sm">
    <CardContent className="p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
              <Check className="size-3.5" />
            </span>
            Connected
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 sm:gap-x-10">
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Spreadsheet</dt>
              <dd className="mt-1 truncate font-medium text-foreground">Google Sheet</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Worksheet</dt>
              <dd className="mt-1 truncate font-medium text-foreground">{config.worksheetName}</dd>
            </div>
          </dl>
          {isDrifting && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <p>Your form has new fields that are not mapped to this sheet. Click Configure to map them.</p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" size="sm" className="border-border bg-muted text-foreground hover:bg-accent" asChild>
            <a href={`https://docs.google.com/spreadsheets/d/${config.spreadsheetId}/edit`} target="_blank" rel="noreferrer">
              <ExternalLink className="size-3.5" />
              Open sheet
            </a>
          </Button>
          <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={onConfigure}>
            Configure
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
}

function MappingSection({ fields, isLoadingFields, headers, isLoadingHeaders, headersError, refetchHeaders, mapping, onChange, isOpen, onOpenChange }: { fields: Array<{ id: string; label: string }> | undefined; isLoadingFields: boolean; headers: string[] | undefined; isLoadingHeaders: boolean; headersError: unknown; refetchHeaders: () => unknown; mapping: Record<string, string>; onChange: (fieldId: string, columnHeader: string) => void; isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const previewFields = fields?.slice(0, 4) ?? []
  const columnHeaders = headers ?? []
  return <section className="space-y-4 border-t border-border pt-6"><div className="space-y-2"><h3 className="font-medium text-foreground">Response fields</h3><p className="text-sm text-muted-foreground">Your form responses will automatically sync with this spreadsheet.</p></div>{isLoadingFields ? <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Loading response fields…</div> : !fields?.length ? <p className="text-sm text-muted-foreground">Add fields to your form before configuring this sheet.</p> : <div className="flex flex-wrap gap-2">{previewFields.map((field) => <span key={field.id} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-500/8 px-3 py-1.5 text-xs text-foreground"><Check className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" /><span className="truncate">{field.label}</span></span>)}{fields.length > previewFields.length && <span className="px-2 py-1.5 text-xs text-muted-foreground">+{fields.length - previewFields.length} more</span>}</div>}<Collapsible open={isOpen} onOpenChange={onOpenChange}><CollapsibleTrigger asChild><Button variant="ghost" size="sm" className="px-0 text-foreground hover:bg-transparent hover:text-foreground" aria-expanded={isOpen}>Advanced field mapping <ChevronDown className={`transition-transform ${isOpen ? "rotate-180" : ""}`} /></Button></CollapsibleTrigger><CollapsibleContent className="mt-4 space-y-4 rounded-xl border border-border bg-background p-4 sm:p-5"><div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><h4 className="text-sm font-medium text-foreground">Match form fields to sheet columns</h4><p className="mt-1 text-xs leading-5 text-muted-foreground">Use the first row of your worksheet for column names.</p></div><Button variant="outline" size="sm" onClick={() => refetchHeaders()} disabled={isLoadingHeaders} className="shrink-0 border-border bg-muted text-foreground hover:bg-accent">{isLoadingHeaders ? <Loader2 className="animate-spin" /> : <RefreshCw />}{isLoadingHeaders ? "Loading columns…" : "Refresh columns"}</Button></div>{headersError ? <InlineIssue title="Couldn’t load columns" description={errorCopy(headersError, "Try refreshing the columns.")} onRetry={() => refetchHeaders()} /> : isLoadingHeaders ? <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Loading columns…</div> : headers?.length === 0 ? <InlineIssue title="No columns found" description="Add column names to the first row of this worksheet, then try again." onRetry={() => refetchHeaders()} /> : <div className="space-y-3">{fields?.map((field) => <div key={field.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_24px_minmax(0,1fr)] sm:items-center sm:gap-3"><div className="min-w-0 truncate rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground" title={field.label}>{field.label}</div><span className="hidden text-center text-muted-foreground sm:block" aria-hidden="true">→</span><Select value={mapping[field.id] || "__unmapped"} onValueChange={(value) => onChange(field.id, value === "__unmapped" ? "" : value)}><SelectTrigger className="w-full bg-card border-border text-foreground"><SelectValue placeholder="Choose a column" /></SelectTrigger><SelectContent><SelectItem value="__unmapped">Do not map</SelectItem>{columnHeaders.map((header) => <SelectItem key={header} value={header}>{header}</SelectItem>)}</SelectContent></Select></div>)}</div>}</CollapsibleContent></Collapsible></section>
}

function InlineIssue({ title, description, onRetry }: { title: string; description: string; onRetry: () => unknown }) { return <div className="flex flex-col gap-3 rounded-xl border border-rose-400/15 bg-rose-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-3"><AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-700 dark:text-rose-400" /><div><p className="text-sm font-medium text-foreground">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p></div></div><Button variant="outline" size="sm" onClick={() => onRetry()} className="shrink-0 border-border bg-muted text-foreground hover:bg-accent">Try again</Button></div> }
