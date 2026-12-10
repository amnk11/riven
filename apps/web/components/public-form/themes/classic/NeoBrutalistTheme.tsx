"use client";

import React from "react";
import { Send, AlertCircle } from "lucide-react";
import { IntelligentFieldGrid, TrustFooter } from "~/components/public-form/AdaptiveCanvas";
import {
  NeoButton,
  NeoCheckboxFrame,
  NeoInputFrame,
} from "~/components/public-form/NeoBrutalistPrimitives";
import type { ClassicThemeProps } from "~/components/public-form/types";

export function NeoBrutalistTheme({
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
  submitError,
}: ClassicThemeProps) {
  const renderSubmitError = () =>
    submitError ? (
      <div
        role="alert"
        aria-live="polite"
        className="mt-6 p-4 rounded-none bg-red-50 border-[2.5px] border-black text-black flex items-start gap-3 shadow-[4px_4px_0px_0px_#dc2626]"
      >
        <AlertCircle className="size-5 text-red-600 shrink-0 mt-0.5 stroke-[2.5]" />
        <div className="space-y-0.5 min-w-0">
          <p className="font-black text-sm uppercase text-black">Submission Error</p>
          <p className="text-xs font-mono font-bold text-zinc-800">{submitError}</p>
        </div>
      </div>
    ) : null;

  return (
    <div className="w-full max-w-4xl mx-auto my-auto p-2 sm:p-6 font-sans">
      <div className="w-full bg-[#F5F1E8] border-[3px] border-black rounded-none shadow-[8px_8px_0px_0px_#000000] flex flex-col transition-all">
        {/* Title & Description Section */}
        <div className="p-6 sm:p-10 border-b-[2.5px] border-black space-y-3 bg-[#F5F1E8]">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] text-black">
            {form.title}
          </h1>
          {form.description && (
            <p className="text-xs sm:text-sm font-mono text-zinc-700 leading-relaxed max-w-2xl">
              {"// "}{form.description}
            </p>
          )}
        </div>

        {/* Form Fields Section */}
        <div className="p-6 sm:p-10 bg-white">
          <form
            onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
                e.preventDefault();
              }
            }}
            className="space-y-8"
          >
            {sortedFields.length === 0 ? (
              <div className="py-12 px-6 rounded-none text-center border-2 border-dashed border-black bg-[#F5F1E8]">
                <p className="text-sm font-mono font-black text-black">
                  ■ NO QUESTIONS CONFIGURED YET.
                </p>
              </div>
            ) : (
              <IntelligentFieldGrid
                fields={sortedFields}
                renderField={(field, idx) => (
                  <div key={field.id} className="space-y-2">
                    <FormFieldInputComponent
                      field={field}
                      register={register}
                      setValue={setValue}
                      watch={watch}
                      control={control}
                      errors={errors}
                      stepIndex={idx}
                    />
                  </div>
                )}
              />
            )}

            {sortedFields.length > 0 && (
              <>
                {/* Email Confirmation Copy */}
                <div className="pt-6 border-t-[2.5px] border-black space-y-3">
                  <NeoCheckboxFrame
                    id="sendCopyEmailCheckboxNeo"
                    checked={wantEmailCopy}
                    onChange={(checked) => setWantEmailCopy(checked)}
                    label="Send confirmation receipt to my email"
                    description="Receive a verification copy with all submitted answers"
                  />

                  {wantEmailCopy && (
                    <div className="pt-2">
                      <NeoInputFrame className="p-0">
                        <input
                          type="email"
                          placeholder="developer@domain.com"
                          value={responseEmail}
                          onChange={(e) => setResponseEmail(e.target.value)}
                          required={wantEmailCopy}
                          className="w-full text-xs font-mono font-semibold h-11 px-4 bg-transparent text-black placeholder:text-zinc-500 focus:outline-none"
                        />
                      </NeoInputFrame>
                    </div>
                  )}
                </div>

                {renderSubmitError()}

                {/* Submit Action */}
                <div className="pt-4">
                  <NeoButton
                    type="submit"
                    disabled={isSubmitting}
                    variant="primary"
                    className="w-full h-14 text-sm sm:text-base font-black"
                    icon={
                      isSubmitting ? (
                        <span className="size-4.5 rounded-none border-[2.5px] border-black border-t-transparent animate-spin" />
                      ) : (
                        <Send className="size-4.5 stroke-3" />
                      )
                    }
                  >
                    {isSubmitting ? "TRANSMITTING RESPONSES..." : "SUBMIT FORM ↵"}
                  </NeoButton>
                </div>
              </>
            )}
          </form>
        </div>

        {/* Bottom Trust Line */}
        <div className="p-4 sm:p-6 border-t-[2.5px] border-black bg-[#F5F1E8]">
          <TrustFooter />
        </div>
      </div>
    </div>
  );
}
