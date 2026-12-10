"use client";

import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Input } from "~/components/ui/input";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import { IntelligentFieldGrid } from "~/components/public-form/AdaptiveCanvas";
import type { ClassicThemeProps } from "~/components/public-form/types";

export function CorporateTheme({
  isEmbedMode,
  form,
  sortedFields,
  FormFieldInputComponent,
  onSubmit,
  wantEmailCopy,
  setWantEmailCopy,
  responseEmail,
  setResponseEmail,
  isSubmitting,
  register,
  handleSubmit,
  setValue,
  watch,
  control,
  errors,
  renderSubmitError,
}: ClassicThemeProps) {
  const t = useFormTheme();
  const brandColor = t.primaryColor || "#ffffff";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={isEmbedMode ? "" : "min-h-[100dvh] flex flex-col"}>
      <div
        className={`relative w-full max-w-[72rem] mx-auto my-auto flex flex-col md:flex-row items-start justify-center gap-6 lg:gap-16 font-sans antialiased selection:bg-zinc-500/30 ${
          isEmbedMode ? "" : "pb-4 sm:pb-16 md:pb-24 px-4 sm:px-6"
        }`}
        style={{ fontFamily: t.fontFamily || "Inter, system-ui, sans-serif" }}
      >
        {/* Left Column: Sticky Header */}
        <div 
          className={`w-full md:w-[40%] sticky top-0 md:top-24 z-30 flex flex-col transition-colors ${
            isEmbedMode ? "pt-4" : "pt-4 sm:pt-16 md:pt-0"
          }`}
        style={{
          // On mobile, give it a solid/translucent background so scrolling content doesn't clash
          backgroundColor: typeof window !== "undefined" && window.innerWidth < 768 ? (t.isDark ? "rgba(9,9,11,0.85)" : "rgba(250,250,250,0.85)") : "transparent",
          backdropFilter: typeof window !== "undefined" && window.innerWidth < 768 ? "blur(12px)" : "none",
          borderBottom: typeof window !== "undefined" && window.innerWidth < 768 ? `1px solid ${t.borderColor}` : "none",
          margin: typeof window !== "undefined" && window.innerWidth < 768 ? "0 -1rem" : "0", // extend full width of parent px-4
          padding: typeof window !== "undefined" && window.innerWidth < 768 ? "1rem 1rem 1.5rem 1rem" : undefined,
        }}
      >
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 sm:space-y-4"
        >
          <h1
            className="text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.02em] leading-[1.1]"
            style={{ color: t.textColor }}
          >
            {form.title}
          </h1>
          
          {form.description && (
            <p
              className="text-sm sm:text-lg font-normal leading-relaxed opacity-75 max-w-md"
              style={{ color: t.mutedTextColor || t.textColor }}
            >
              {form.description}
            </p>
          )}

          {!isEmbedMode && (
            <div className="hidden md:flex flex-col gap-3 pt-8 mt-4 border-t" style={{ borderColor: t.borderColor }}>
              <div className="flex items-center gap-2 opacity-60">
                <Check className="size-4" style={{ color: brandColor }} />
                <span className="text-sm font-medium" style={{ color: t.textColor }}>End-to-end encrypted</span>
              </div>
              <div className="flex items-center gap-2 opacity-60">
                <Check className="size-4" style={{ color: brandColor }} />
                <span className="text-sm font-medium" style={{ color: t.textColor }}>Enterprise grade security</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Right Column: The Form Card */}
      <div className={`w-full md:w-[60%] flex-1 ${isEmbedMode ? "" : "pt-4 sm:pt-16 md:pt-24"}`}>
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className={`w-full relative overflow-hidden ${
            isEmbedMode
              ? ""
              : "bg-white dark:bg-[#09090B] rounded-2xl sm:rounded-[1.5rem] border"
          } shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_2px_8px_rgba(0,0,0,0.04),0_16px_32px_-4px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_2px_8px_rgba(255,255,255,0.02),0_16px_32px_-4px_rgba(0,0,0,0.2)]`}
          style={{
            backgroundColor: isEmbedMode ? "transparent" : t.surfaceBg,
            borderColor: isEmbedMode ? "transparent" : t.borderColor,
            color: t.textColor,
          }}
        >
          {/* Premium Gradient Top Line */}
          {!isEmbedMode && (
            <div
              className="absolute top-0 left-0 right-0 h-1 z-20"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${brandColor} 50%, transparent 100%)`,
                opacity: 0.8,
              }}
            />
          )}

          <div className={isEmbedMode ? "p-2" : "p-6 sm:p-10 lg:p-12"}>
            <form
              onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
                  e.preventDefault();
                }
              }}
              className="space-y-8 sm:space-y-10"
            >
              {sortedFields.length === 0 ? (
                <div
                  className="py-16 px-6 rounded-xl border border-dashed text-center text-sm font-medium opacity-60"
                  style={{ borderColor: t.borderColor }}
                >
                  No active fields configured in this record.
                </div>
              ) : (
                <div className="text-left">
                  <IntelligentFieldGrid
                    fields={sortedFields}
                    renderField={(field, idx) => (
                      <motion.div
                        initial={mounted ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.15 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                        key={field.id}
                      >
                        <FormFieldInputComponent
                          field={field}
                          register={register}
                          setValue={setValue}
                          watch={watch}
                          control={control}
                          errors={errors}
                          stepIndex={idx}
                        />
                      </motion.div>
                    )}
                  />
                </div>
              )}

              {sortedFields.length > 0 && (
                <motion.div
                  initial={mounted ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + sortedFields.length * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6 pt-6"
                >
                  {/* Enterprise Receipt Option */}
                  <div className="pt-8 border-t space-y-5" style={{ borderColor: t.borderColor }}>
                    <label
                      htmlFor="sendCopyEmailCheckboxCorporate"
                      className="inline-flex items-center gap-3 cursor-pointer group select-none text-sm font-medium transition-colors"
                      style={{ color: t.textColor }}
                    >
                      <motion.div
                        whileTap={{ scale: 0.9 }}
                        className="relative size-5 rounded-[4px] border shadow-sm flex items-center justify-center transition-colors duration-200"
                        style={{
                          backgroundColor: wantEmailCopy ? brandColor : "transparent",
                          borderColor: wantEmailCopy ? brandColor : t.borderColor,
                        }}
                      >
                        <AnimatePresence>
                          {wantEmailCopy && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.2 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.2 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <Check className="size-3.5 stroke-[3]" style={{ color: t.primaryForeground || "#ffffff" }} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                      <input
                        id="sendCopyEmailCheckboxCorporate"
                        type="checkbox"
                        checked={wantEmailCopy}
                        onChange={(e) => setWantEmailCopy(e.target.checked)}
                        className="sr-only"
                      />
                      <span className="opacity-80 group-hover:opacity-100 transition-opacity">
                        Send a receipt of my responses
                      </span>
                    </label>

                    <AnimatePresence initial={false}>
                      {wantEmailCopy && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pt-2 pb-1">
                            <Input
                              type="email"
                              placeholder="work@company.com"
                              value={responseEmail}
                              onChange={(e) => setResponseEmail(e.target.value)}
                              required={wantEmailCopy}
                              className="w-full text-sm h-11 rounded-lg border shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-1"
                              style={{
                                backgroundColor: t.inputBg,
                                borderColor: t.borderColor,
                                color: t.textColor,
                              }}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {renderSubmitError()}

                  {/* Ultra-Premium Submit Button */}
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="relative w-full h-12 sm:h-14 mt-4 rounded-xl font-semibold text-[15px] shadow-[0_1px_3px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.1)] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 overflow-hidden group transition-transform"
                    style={{
                      backgroundColor: brandColor,
                      color: t.primaryForeground || "#ffffff",
                    }}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-[0.08] transition-opacity bg-white" />
                    
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-3 relative z-10">
                        <span className="size-4.5 rounded-full border-[2.5px] border-current border-t-transparent animate-spin" />
                        <span>Processing...</span>
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2.5 relative z-10">
                        <span>Submit</span>
                      </span>
                    )}
                  </motion.button>
                </motion.div>
              )}
            </form>
          </div>
        </motion.div>

        {!isEmbedMode && (
          <div className="mt-6 flex items-center justify-center md:justify-start gap-2 opacity-50 text-[11px] font-medium" style={{ color: t.textColor }}>
            <span>Powered by Riven</span>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
