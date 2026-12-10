"use client";

import React from "react";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import { IntelligentFieldGrid, TrustFooter } from "~/components/public-form/AdaptiveCanvas";
import {
  SketchCard,
  SketchButton,
  SketchAirplaneDoodle,
  SketchCheckboxFrame,
  SketchInputFrame,
  SK,
} from "~/components/public-form/SketchPrimitives";
import type { ClassicThemeProps } from "~/components/public-form/types";

export function SketchTheme({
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

  return (
    <div className="relative w-full max-w-3xl lg:max-w-4xl flex flex-col items-center justify-start my-auto py-6 sm:py-10 px-2 sm:px-4">
      <SketchCard
        surfaceBg={t.surfaceBg || SK.surfaceBg}
        borderColor={t.borderColor || SK.border}
        hasCornerMarks={true}
        className={`w-full ${isEmbedMode ? "p-5 sm:p-7" : "p-8 sm:p-12 md:p-16"} space-y-8 sm:space-y-10 min-h-[75vh] flex flex-col justify-between`}
      >
        {/* Header Section with Paper Airplane Doodle */}
        <div className="space-y-3 pb-2 border-b border-dashed border-[#24201D]/20">
          <div className="flex items-start justify-between gap-6">
            <h1
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#1C1917] leading-[1.15]"
              style={{ fontFamily: SK.headingFont }}
            >
              {form.title}
            </h1>
            <div className="shrink-0 pt-1">
              <SketchAirplaneDoodle className="w-12 h-8 sm:w-14 sm:h-9" />
            </div>
          </div>

          {form.description && (
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl font-normal">
              {form.description}
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
              e.preventDefault();
            }
          }}
          className="space-y-6"
        >
          {sortedFields.length === 0 ? (
            <div className="py-12 px-6 rounded-xl text-center border border-dashed border-[#24201D]/25 bg-white/40">
              <p className="text-sm font-medium text-[#78716C]">
                This form has no questions yet.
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
            <>
              {/* Optional Email Copy Receipt */}
              <div className="pt-4 border-t border-dashed border-[#24201D]/20 space-y-3">
                <SketchCheckboxFrame
                  id="sendCopyEmailCheckboxSketch"
                  checked={wantEmailCopy}
                  onChange={(checked) => setWantEmailCopy(checked)}
                  label={
                    <span className="text-xs sm:text-sm text-[#57534E]">
                      Send me a copy of my responses via email
                    </span>
                  }
                />

                {wantEmailCopy && (
                  <div className="pt-1.5 animate-in fade-in duration-150">
                    <SketchInputFrame>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={responseEmail}
                        onChange={(e) => setResponseEmail(e.target.value)}
                        required={wantEmailCopy}
                        className="w-full text-sm h-11 px-3.5 bg-transparent text-[#1C1917] placeholder:text-[#8C857B] focus:outline-none font-normal"
                      />
                    </SketchInputFrame>
                  </div>
                )}
              </div>

              {renderSubmitError()}

              {/* Bottom Right Submit Action (Reference Top Row) */}
              <div className="pt-6 border-t border-dashed border-[#24201D]/20 flex items-center justify-end">
                <SketchButton
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto min-w-[160px] px-8 py-3.5 text-base sm:text-lg"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="size-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Submitting...</span>
                    </span>
                  ) : (
                    <>
                      <span>Submit</span>
                      <span>→</span>
                    </>
                  )}
                </SketchButton>
              </div>
            </>
          )}
        </form>

        <TrustFooter />
      </SketchCard>
    </div>
  );
}
