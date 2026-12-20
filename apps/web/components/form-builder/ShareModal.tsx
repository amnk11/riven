"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Copy,
  Check,
  ExternalLink,
  Download,
  QrCode,
  Link as LinkIcon,
  Code2,
  ArrowRight,
  Monitor,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "~/components/ui/tabs";
import { getAppBaseUrl } from "~/lib/embed/iframe";
import { toast } from "sonner";
import posthog from "posthog-js";

export interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formId: string;
  formTitle?: string;
  publicUrl?: string;
}

export function ShareModal({
  open,
  onOpenChange,
  formId,
  formTitle,
  publicUrl: propPublicUrl,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadingSvg, setDownloadingSvg] = useState(false);

  const baseUrl = useMemo(() => getAppBaseUrl(), []);

  const publicUrl =
    propPublicUrl ||
    (baseUrl ? `${baseUrl}/form/${formId}` : typeof window !== "undefined" ? `${window.location.origin}/form/${formId}` : `/form/${formId}`);

  const handleCopyLink = useCallback(async () => {
    if (!publicUrl) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(publicUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = publicUrl;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      posthog.capture("form_link_copied");
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
      toast.error("Failed to copy link. Please copy manually.");
    }
  }, [publicUrl]);

  const handleOpenForm = useCallback(() => {
    if (!publicUrl) return;
    window.open(publicUrl, "_blank", "noopener,noreferrer");
  }, [publicUrl]);

  const handleDownloadPng = useCallback(async () => {
    if (!publicUrl) return;
    try {
      setDownloadingPng(true);
      const QRCode = (await import("qrcode")).default;
      const dataUrl = await QRCode.toDataURL(publicUrl, {
        width: 1024,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "riven-form-qr.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("QR Code downloaded (PNG)");
    } catch (err) {
      console.error("Failed to generate PNG QR code:", err);
      toast.error("Failed to download QR code. Please try again.");
    } finally {
      setDownloadingPng(false);
    }
  }, [publicUrl]);

  const handleDownloadSvg = useCallback(async () => {
    if (!publicUrl) return;
    try {
      setDownloadingSvg(true);
      const QRCode = (await import("qrcode")).default;
      const svgString = await QRCode.toString(publicUrl, {
        type: "svg",
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "riven-form-qr.svg";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      toast.success("QR Code downloaded (SVG)");
    } catch (err) {
      console.error("Failed to generate SVG QR code:", err);
      toast.error("Failed to download SVG QR code. Please try again.");
    } finally {
      setDownloadingSvg(false);
    }
  }, [publicUrl]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-secondary border-border border-t-input text-foreground backdrop-blur-2xl rounded-lg max-w-lg p-6 shadow-md">
        <DialogHeader className="space-y-1 text-left">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-border bg-card text-[11px] font-medium text-foreground w-fit">
            <span className="size-1.5 rounded-full bg-studio-brand" />
            <span>Live Distribution</span>
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground pt-1">
            Share Form
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            {formTitle ? `"${formTitle}" is published and live.` : "Your form is published and live."} Share via public link, QR code, or embed on your website.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="link" className="mt-4 space-y-4">
          <TabsList className="grid grid-cols-2 w-full bg-card border border-border p-1 rounded-xl">
            <TabsTrigger
              value="link"
              className="text-xs font-semibold data-[state=active]:bg-muted data-[state=active]:text-foreground rounded-lg transition-all flex items-center gap-2 text-muted-foreground cursor-pointer"
            >
              <LinkIcon className="size-3.5" />
              <span>Public Link &amp; QR</span>
            </TabsTrigger>
            <TabsTrigger
              value="embed"
              className="text-xs font-semibold data-[state=active]:bg-muted data-[state=active]:text-foreground rounded-lg transition-all flex items-center gap-2 text-muted-foreground cursor-pointer"
            >
              <Code2 className="size-3.5" />
              <span>Embed Page</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: PUBLIC LINK & QR */}
          <TabsContent value="link" className="space-y-5 mt-0 outline-none data-[state=inactive]:hidden" forceMount>
            {/* Public Link Section */}
            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Public Link
              </label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={publicUrl}
                  className="font-mono text-xs bg-card border-border text-foreground h-9 rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <Button
                  size="sm"
                  className="h-9 px-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs shrink-0 hover:bg-primary/90 transition-all cursor-pointer shadow-xs"
                  onClick={handleCopyLink}
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 mr-1 text-primary-foreground" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 px-3 rounded-xl border-border bg-muted text-foreground hover:bg-accent hover:text-foreground shrink-0 text-xs cursor-pointer"
                  onClick={handleOpenForm}
                  title="Open Form in new tab"
                >
                  <ExternalLink className="size-3.5 mr-1 text-muted-foreground" />
                  <span>Open</span>
                </Button>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="p-5 rounded-lg border border-border bg-card backdrop-blur-xl flex flex-col items-center justify-center space-y-3.5 text-center relative overflow-hidden group">
              <div className="p-3.5 bg-white rounded-lg shadow-sm transition-transform duration-300 group-hover:scale-[1.02]">
                {publicUrl ? (
                  <QRCodeSVG
                    value={publicUrl}
                    size={150}
                    level="H"
                    includeMargin={false}
                  />
                ) : (
                  <div className="size-38 flex items-center justify-center text-muted-foreground text-xs">
                    Generating QR...
                  </div>
                )}
              </div>

              <div className="space-y-0.5 z-10">
                <p className="text-xs font-semibold text-foreground flex items-center justify-center gap-1.5">
                  <QrCode className="size-3.5 text-studio-brand" />
                  <span>Scan to open this form</span>
                </p>
                <p className="text-[11px] text-muted-foreground font-normal">
                  Point any smartphone camera at the QR code to open the public form instantly.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1 z-10 w-full justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!publicUrl || downloadingPng}
                  onClick={handleDownloadPng}
                  className="h-8.5 rounded-xl border-border bg-muted text-foreground hover:bg-accent text-xs font-medium px-4 backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                >
                  <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                  <span>{downloadingPng ? "Downloading..." : "Download PNG"}</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={!publicUrl || downloadingSvg}
                  onClick={handleDownloadSvg}
                  className="h-8.5 rounded-xl border-border bg-muted text-foreground hover:bg-accent text-xs font-medium px-4 backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                >
                  <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                  <span>{downloadingSvg ? "Downloading..." : "Download SVG"}</span>
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: EMBED CTA CARD */}
          <TabsContent value="embed" className="mt-0 outline-none space-y-4 pt-1">
            <div className="p-6 rounded-lg border border-border bg-card backdrop-blur-xl text-left space-y-4 relative overflow-hidden group">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg border border-border bg-muted text-studio-brand shadow-inner">
                  <Monitor className="size-5" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-semibold text-foreground">Embed on your website</h3>
                  <p className="text-xs text-muted-foreground">
                    Full developer experience for embedding forms.
                  </p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Configure iframe embeds, generated code for HTML/React/Next.js/Webflow, simulate Desktop &amp; Mobile viewports, and access event contract documentation.
              </p>

              <div className="pt-2">
                <Button
                  size="sm"
                  asChild
                  onClick={() => onOpenChange(false)}
                  className="w-full h-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Link href={`/dashboard/forms/${formId}/embed`}>
                    <span>Open Embed Page</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
