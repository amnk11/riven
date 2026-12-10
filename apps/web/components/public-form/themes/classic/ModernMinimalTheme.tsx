"use client";

import React from "react";
import { Send, MessageSquare, Ticket, Smile, Mail, Briefcase, BarChart3, LifeBuoy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Input } from "~/components/ui/input";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import { IntelligentFieldGrid, TrustFooter } from "~/components/public-form/AdaptiveCanvas";
import type { ClassicThemeProps } from "~/components/public-form/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  MessageSquare,
  Ticket,
  Smile,
  Mail,
  Briefcase,
  BarChart3,
  LifeBuoy,
};

export function ModernMinimalTheme({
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
  const theme = form.theme || {};
  const IconComp = theme.headerIcon && ICON_MAP[theme.headerIcon] ? ICON_MAP[theme.headerIcon]! : null;

  return (
    <div
      className="relative w-full max-w-4xl mx-auto flex flex-col items-center justify-start font-sans selection:bg-zinc-500/30"
      style={{ fontFamily: t.fontFamily }}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full ${
          isEmbedMode
            ? "p-4 sm:p-6"
            : "p-8 sm:p-12 md:p-16 rounded-[2.5rem]"
        } space-y-12 transition-colors duration-300`}
        style={{
          backgroundColor: isEmbedMode ? "transparent" : t.surfaceBg,
          color: t.textColor,
        }}
      >
        {/* Form Title & Header */}
        <div
          className="space-y-4 pb-8 border-b"
          style={{ borderColor: t.borderColor }}
        >
          {IconComp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="size-14 rounded-2xl flex items-center justify-center mb-4 relative overflow-hidden"
              style={{ color: t.primaryColor }}
            >
              <div className="absolute inset-0 opacity-15" style={{ backgroundColor: t.primaryColor }} />
              <IconComp className="size-6 stroke-[2.5] relative z-10" />
            </motion.div>
          )}

          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.1]"
            style={{ color: t.textColor }}
          >
            {form.title}
          </h1>

          {form.description && (
            <p
              className="text-base sm:text-lg leading-relaxed font-normal opacity-80 max-w-2xl"
              style={{ color: t.mutedTextColor }}
            >
              {form.description}
            </p>
          )}
        </div>

        {/* Dynamic Fields with Intelligent Grid */}
        <form
          onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
              e.preventDefault();
            }
          }}
          className="space-y-10"
        >
          {sortedFields.length === 0 ? (
            <div
              className="py-16 px-8 rounded-3xl text-center border border-dashed"
              style={{ borderColor: t.borderColor }}
            >
              <p
                className="text-base font-medium opacity-60"
                style={{ color: t.mutedTextColor }}
              >
                This form has no fields yet.
              </p>
            </div>
          ) : (
            <IntelligentFieldGrid
              fields={sortedFields}
              renderField={(field, idx) => (
                <FormFieldInputComponent
                  key={field.id}
                  field={field}
                  register={register}
                  setValue={setValue}
                  watch={watch}
                  control={control}
                  errors={errors}
                  stepIndex={idx}
                />
              )}
            />
          )}

          {sortedFields.length > 0 && (
            <div className="space-y-8">
              {/* Email Copy Request Section */}
              <div
                className="pt-8 border-t space-y-4"
                style={{ borderColor: t.borderColor }}
              >
                <label
                  htmlFor="sendCopyEmailCheckboxModern"
                  className="inline-flex items-center gap-3 cursor-pointer group select-none"
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className="relative flex items-center justify-center size-5 rounded-md border shadow-sm transition-colors"
                    style={{
                      backgroundColor: wantEmailCopy ? t.primaryColor : (t.isDark ? "#18181b" : "#ffffff"),
                      borderColor: wantEmailCopy ? t.primaryColor : (t.isDark ? "#3f3f46" : (t.borderColor || "#d4d4d8")),
                    }}
                  >
                    <AnimatePresence>
                      {wantEmailCopy && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5 }}
                          transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                          className="text-white text-sm font-bold absolute"
                        >
                          ✓
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                  <input
                    id="sendCopyEmailCheckboxModern"
                    type="checkbox"
                    checked={wantEmailCopy}
                    onChange={(e) => setWantEmailCopy(e.target.checked)}
                    className="sr-only"
                  />
                  <span
                    className="text-sm font-medium select-none opacity-85 group-hover:opacity-100 transition-opacity"
                    style={{ color: t.mutedTextColor }}
                  >
                    Send me a confirmation copy of my responses
                  </span>
                </label>

                <AnimatePresence initial={false}>
                  {wantEmailCopy && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, y: -10 }}
                      animate={{ height: "auto", opacity: 1, y: 0 }}
                      exit={{ height: 0, opacity: 0, y: -10 }}
                      transition={{ type: "spring", bounce: 0, damping: 1, duration: 0.4 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2">
                        <Input
                          type="email"
                          placeholder="Enter your email address..."
                          value={responseEmail}
                          onChange={(e) => setResponseEmail(e.target.value)}
                          required={wantEmailCopy}
                          className="w-full text-sm h-12 rounded-xl border focus-visible:outline-none transition-shadow"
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

              {/* Submit CTA - Instantaneous Press State */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", bounce: 0, duration: 0.2 }}
                type="submit"
                disabled={isSubmitting}
                className="w-full h-14 rounded-2xl font-bold text-base tracking-wide border shadow-sm flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{
                  backgroundColor: t.primaryColor,
                  color: t.primaryForeground,
                  borderColor: t.borderColor,
                }}
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-3">
                    <span className="size-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                    <span>Submitting...</span>
                  </span>
                ) : (
                  <>
                    <Send className="size-5" />
                    <span>Submit Form</span>
                  </>
                )}
              </motion.button>
            </div>
          )}
        </form>

        <TrustFooter />
      </motion.div>
    </div>
  );
}
