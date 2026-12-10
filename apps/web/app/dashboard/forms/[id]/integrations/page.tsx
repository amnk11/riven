"use client"

import { use, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Blocks, Check, FileSpreadsheet, Loader2, Unplug } from "lucide-react"
import { toast } from "sonner"
import { Button } from "~/components/ui/button"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "~/components/ui/breadcrumb"
import { GoogleSheetsConfig } from "~/components/integrations/GoogleSheetsConfig"
import { DeliveryStatus } from "~/components/integrations/DeliveryStatus"
import { useGetConnections, useGetFormIntegrations, useDisconnect } from "~/hooks/api/integration"
import { useGetForm } from "~/hooks/api/form"

const oauthErrors: Record<string, { title: string; description: string }> = {
  access_denied: { title: "Google connection was cancelled", description: "You can try again whenever you’re ready." },
  OAuthExchangeFailed: { title: "Couldn’t connect to Google", description: "Please try again." },
  MissingCode: { title: "Couldn’t connect to Google", description: "Please try again." },
  MissingTokens: { title: "Couldn’t connect to Google", description: "Please reconnect your Google account." },
}

export default function IntegrationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: formId } = use(params)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { form, isLoading: isFormLoading } = useGetForm(formId)
  const { connections, isLoading: isConnectionsLoading } = useGetConnections()
  const { integrations, isLoading: isIntegrationsLoading } = useGetFormIntegrations(formId)
  const { disconnectAsync, status: disconnectStatus } = useDisconnect()
  const isDisconnecting = disconnectStatus === "pending"
  const oauthError = searchParams.get("error")

  const handleDisconnect = async (connectionId: string) => {
    try {
      await disconnectAsync({ connectionId })
      toast.success("Google account disconnected", { description: "All tokens have been removed." })
    } catch {
      toast.error("Couldn't disconnect", { description: "Please try again." })
    }
  }

  useEffect(() => {
    if (!oauthError) return
    const message = oauthErrors[oauthError] ?? { title: "Couldn’t connect to Google", description: "Please try again." }
    toast.error(message.title, { description: message.description })
    router.replace(pathname)
  }, [oauthError, pathname, router])

  if (isFormLoading || isConnectionsLoading || isIntegrationsLoading) return <div className="flex flex-1 items-center justify-center bg-[#0D0F10] p-8 text-[#9A9D96]" role="status"><Loader2 className="mr-2 size-5 animate-spin" /> Loading integrations…</div>
  if (!form) return <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#0D0F10] p-8 text-center"><p className="text-sm text-[#9A9D96]">We couldn’t find this form.</p><Button variant="outline" className="border-white/10 bg-[#1A1E21] text-[#F1EFEA] hover:bg-[#22272B]" asChild><Link href="/dashboard/forms">Back to forms</Link></Button></main>

  const connection = connections?.find((item) => item.provider === "google_sheets")
  const integration = integrations?.find((item) => item.provider === "google_sheets")
  const isConfigured = !!integration?.config
  const authHref = `/api/integrations/google/auth?redirect=/dashboard/forms/${formId}/integrations`

  return <main className="min-h-full flex-1 overflow-y-auto bg-[#0D0F10] px-4 py-6 text-[#F1EFEA] sm:px-6 sm:py-8 lg:px-10"><div className="mx-auto w-full max-w-4xl space-y-8">
    <Breadcrumb><BreadcrumbList className="text-xs"><BreadcrumbItem><BreadcrumbLink asChild><Link href="/dashboard">Dashboard</Link></BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem className="min-w-0"><BreadcrumbLink asChild><Link href={`/dashboard/forms/${formId}`} className="max-w-40 truncate sm:max-w-xs">{form.title}</Link></BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Integrations</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
    <header className="max-w-2xl space-y-2"><div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#9A9D96]"><Blocks className="size-3.5" /> Form integrations</div><h1 className="text-3xl font-bold tracking-tight text-[#F1EFEA] sm:text-4xl">Integrations</h1><p className="text-sm leading-6 text-[#9A9D96] sm:text-base">Connect your form to the tools you use.</p></header>
    <section aria-labelledby="google-sheets-title" className="overflow-hidden rounded-2xl border border-[rgba(241,239,234,0.10)] border-t-[rgba(241,239,234,0.16)] bg-[#131618] shadow-xl"><div className="flex flex-col gap-5 p-5 sm:p-7 md:flex-row md:items-center md:justify-between"><div className="flex min-w-0 items-start gap-4"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-400"><FileSpreadsheet className="size-5" /></div><div className="min-w-0 space-y-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><h2 id="google-sheets-title" className="text-lg font-semibold text-[#F1EFEA]">Google Sheets</h2>{connection && <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400"><span className="size-1.5 rounded-full bg-emerald-400" />Connected</span>}</div><p className="max-w-md text-sm leading-6 text-[#9A9D96]">Automatically send your form responses to Google Sheets.</p>{connection?.accountName && <p className="truncate text-xs text-[#626660]">Connected as {connection.accountName}</p>}</div></div>{!connection ? <Button className="shrink-0 bg-[#F1EFEA] text-[#0D0F10] hover:bg-white" asChild><Link href={authHref}>Connect Google</Link></Button> : <div className="flex shrink-0 items-center gap-2">{isConfigured && <span className="inline-flex items-center gap-1.5 text-sm text-emerald-400"><Check className="size-4" /> Configured</span>}<Button variant="outline" size="sm" className="border-rose-500/20 bg-rose-500/5 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300" disabled={isDisconnecting} onClick={() => handleDisconnect(connection.id)}>{isDisconnecting ? <Loader2 className="size-3.5 animate-spin" /> : <Unplug className="size-3.5" />}{isDisconnecting ? "Disconnecting…" : "Disconnect"}</Button></div>}</div></section>
    {connection ? (
      <div className="space-y-8">
        <GoogleSheetsConfig formId={formId} formTitle={form.title} connectionId={connection.id} initialConfig={integration?.config} initialIsActive={integration?.isActive} />
        {isConfigured && <DeliveryStatus formId={formId} />}
      </div>
    ) : <section className="rounded-2xl border border-dashed border-white/10 bg-[#131618]/70 p-8 text-center sm:p-10"><div className="mx-auto max-w-sm space-y-3"><h2 className="text-lg font-semibold text-[#F1EFEA]">Connect Google Sheets to get started</h2><p className="text-sm leading-6 text-[#9A9D96]">Once connected, you can create a response sheet or select one you already use.</p><Button className="mt-2 bg-[#F1EFEA] text-[#0D0F10] hover:bg-white" asChild><Link href={authHref}>Connect Google</Link></Button></div></section>}
  </div></main>
}
