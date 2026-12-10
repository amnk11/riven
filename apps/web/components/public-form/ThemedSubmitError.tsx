import React from "react";
import { AlertCircle, X } from "lucide-react";
import { useFormTheme } from "./FormThemeContext";

export interface ThemedSubmitErrorProps {
  error: string;
  onDismiss?: () => void;
  className?: string;
}

/**
 * ThemedSubmitError renders an error banner that adheres strictly to the active theme's design language,
 * preventing theme visual leakage during submission error states.
 */
export function ThemedSubmitError({ error, onDismiss, className = "" }: ThemedSubmitErrorProps) {
  const t = useFormTheme();
  const templateId = t.templateId || "modern-minimal";

  if (templateId === "neo-brutalist") {
    return (
      <div
        role="alert"
        aria-live="polite"
        className={`p-4 rounded-none border-[2.5px] border-black bg-[#fee2e2] text-red-950 font-mono shadow-[4px_4px_0px_0px_#000000] flex items-start justify-between gap-3 text-sm animate-in fade-in duration-150 ${className}`}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="size-5 text-red-900 shrink-0 mt-0.5 stroke-[2.5]" />
          <div>
            <p className="font-bold text-red-950 uppercase tracking-wide text-xs sm:text-sm">
              Submission Error
            </p>
            <p className="text-xs text-red-900 font-mono mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-red-950 hover:bg-red-200 p-1 -mr-1 border border-black cursor-pointer transition-colors"
            aria-label="Dismiss error"
          >
            <X className="size-4 stroke-[2.5]" />
          </button>
        )}
      </div>
    );
  }

  if (templateId === "sketch") {
    return (
      <div
        role="alert"
        aria-live="polite"
        className={`p-4 rounded-xl border-2 border-dashed border-[#dc2626] bg-[#fef2f2] text-[#991b1b] font-sans shadow-[2px_2px_0px_rgba(220,38,38,0.2)] flex items-start justify-between gap-3 text-sm animate-in fade-in duration-150 ${className}`}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="size-5 text-[#b91c1c] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-[#991b1b]">Submission Error</p>
            <p className="text-xs text-[#b91c1c] mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-[#991b1b] hover:text-red-950 p-1 -mr-1 cursor-pointer transition-colors"
            aria-label="Dismiss error"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  }

  if (templateId === "dark-command") {
    return (
      <div
        role="alert"
        aria-live="polite"
        className={`p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-rose-300 font-mono shadow-[0_0_15px_rgba(244,63,94,0.15)] flex items-start justify-between gap-3 text-sm animate-in fade-in duration-150 ${className}`}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="size-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-rose-300 font-bold tracking-tight text-xs sm:text-sm">
              &gt; SUBMISSION_ERROR
            </p>
            <p className="text-xs text-rose-400 font-mono mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-rose-400 hover:text-rose-200 p-1 -mr-1 rounded-md cursor-pointer transition-colors"
            aria-label="Dismiss error"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  }

  if (templateId === "corporate") {
    return (
      <div
        role="alert"
        aria-live="polite"
        className={`p-4 rounded-md border-2 border-rose-400 bg-rose-50 text-rose-900 font-sans flex items-start justify-between gap-3 text-sm animate-in fade-in duration-150 ${className}`}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="size-5 text-rose-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-900">Submission Error</p>
            <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-rose-700 hover:text-rose-900 p-1 -mr-1 rounded cursor-pointer transition-colors"
            aria-label="Dismiss error"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  }

  if (templateId === "classic-japanese") {
    return (
      <div
        role="alert"
        aria-live="polite"
        className={`p-4 rounded-[11px] border border-[#B74C45]/40 bg-[#F7EBE8] text-[#8C2822] font-serif flex items-start justify-between gap-3 text-sm animate-in fade-in duration-150 ${className}`}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="size-5 text-[#B74C45] shrink-0 mt-0.5" />
          <div>
            <p className="font-serif font-bold text-[#8C2822]">Submission Error (送信エラー)</p>
            <p className="text-xs text-[#A13A33] mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-[#B74C45] hover:text-[#8C2822] p-1 -mr-1 cursor-pointer transition-colors"
            aria-label="Dismiss error"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  }

  // Default: Modern Minimal / Minimal Float / Typeform Modern
  return (
    <div
      role="alert"
      aria-live="polite"
      className={`p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start justify-between gap-3 text-sm animate-in fade-in duration-150 backdrop-blur-md ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="size-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-rose-200">Submission Error</p>
          <p className="text-xs text-rose-300/90 mt-0.5 leading-relaxed">{error}</p>
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-rose-400 hover:text-rose-200 p-1 -mr-1 rounded-md cursor-pointer transition-colors"
          aria-label="Dismiss error"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
