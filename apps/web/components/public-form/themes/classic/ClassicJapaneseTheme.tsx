"use client";

import React from "react";
import { useFormTheme } from "~/components/public-form/FormThemeContext";
import type { ClassicThemeProps } from "~/components/public-form/types";

export function ClassicJapaneseTheme({
  isEmbedMode,
  form,
  sortedFields,
  FormFieldInputComponent,
  onSubmit,
  wantEmailCopy,
  setWantEmailCopy,
  responseEmail,
  setResponseEmail,
  handleSubmit,
  register,
  setValue,
  watch,
  control,
  errors,
  submitError,
  isSubmitting,
}: ClassicThemeProps) {
  const t = useFormTheme();
  
  return (
    <div
      className="relative w-full min-h-screen flex flex-col items-center justify-start font-serif"
      style={{
        fontFamily: t.fontFamily,
      }}
    >
      {/* Background artwork (OUTER) */}
      {!isEmbedMode && (
        <div className="fixed inset-0 z-0 bg-[#EFEBE1]">
          {/* Desktop Background */}
          <div 
            className="hidden sm:block absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/japnese-bg-desktop.webp')" }}
          />
          {/* Mobile Background */}
          <div 
            className="block sm:hidden absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/japnese-bg-mobile.webp')" }}
          />
        </div>
      )}

      {/* Decorative Text outside card (Subtle) */}
      {!isEmbedMode && (
        <>
          <div className="hidden lg:flex fixed top-12 left-12 flex-col items-center gap-1 opacity-70 z-0">
            <span className="text-[#2C2A29] text-sm tracking-widest font-medium vertical-rl pb-4" style={{ writingMode: 'vertical-rl' }}>
              一期一会
            </span>
            <span className="text-[#6D6864] text-[10px] tracking-[0.2em] font-sans font-medium uppercase mt-2 text-center">
              ICHIGO<br/>ICHIE
            </span>
          </div>
          <div className="hidden lg:flex fixed top-12 right-12 flex-col items-start gap-1 opacity-70 z-0">
            <span className="text-[#6D6864] text-[10px] tracking-[0.2em] font-sans font-medium uppercase text-right leading-tight">
              GOOD<br/>PEOPLE<br/>BRIGHTER<br/>TOMORROW
            </span>
            <div className="w-8 h-px bg-[#B74C45] mt-2 ml-auto" />
          </div>
          <div className="hidden lg:flex fixed bottom-12 right-12 flex-col items-start gap-1 opacity-70 z-0">
            <span className="text-[#6D6864] text-[10px] tracking-[0.2em] font-sans font-medium uppercase text-right leading-tight">
              PEOPLE<br/>IDEAS<br/>PROGRESS
            </span>
            <div className="w-8 h-px bg-[#B74C45] mt-2 ml-auto" />
          </div>
        </>
      )}

      {/* Main Form Card */}
      <div
        className={`relative z-10 w-full max-w-185 flex flex-col ${
          isEmbedMode
            ? "p-6 sm:p-10"
            : "my-12 sm:my-20 p-8 sm:p-16 rounded-3xl"
        } transition-all duration-300 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.2),0_0_20px_rgba(0,0,0,0.05)] overflow-hidden`}
        style={{
          borderColor: isEmbedMode ? "transparent" : t.borderColor,
          borderWidth: isEmbedMode ? "0px" : "1px",
          color: t.textColor,
        }}
      >
        {/* INNER FORM BACKGROUND: Washi/Sakura Image */}
        <div className="absolute inset-0 bg-[#F7F0E5] z-0" />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none z-0"
          style={{ backgroundImage: "url('/japnese-bg-cover.webp')" }}
        />
        {/* Subtle wash to ensure contrast if needed */}
        <div className="absolute inset-0 bg-[#F7F0E5]/40 z-0 pointer-events-none" />


        {/* Card Content Layer */}
        <div className="relative z-10 w-full flex flex-col">

          {/* Main Heading */}
          <div className="space-y-6 mb-16">
            <h1
              className="text-4xl sm:text-[54px] font-medium tracking-tight leading-[1.1] text-[#2C2A29] font-serif"
            >
              {form.title || "Let’s Build Something Meaningful"}
            </h1>

            {form.description && (
              <p
                className="text-[18px] leading-relaxed font-normal text-[#6D6864] font-sans"
              >
                {form.description}
              </p>
            )}
          </div>

          {/* Dynamic Fields with Intelligent Grid */}
          <form
            className="relative z-20 w-full"
            onSubmit={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
                e.preventDefault();
              }
            }}
          >
            {sortedFields.length === 0 ? (
              <div
                className="py-12 px-6 rounded-2xl text-center border border-dashed border-[#2C2A29]/20 bg-[#FDFBF7]/50"
              >
                <p
                  className="text-sm font-semibold text-[#6D6864]"
                >
                  This form has no fields yet.
                </p>
              </div>
            ) : (
              <div className="flex flex-col w-full space-y-8">
                {sortedFields.map((field, idx) => (
                  <div key={field.id} className="w-full">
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
                ))}
              </div>
            )}

            {sortedFields.length > 0 && (
              <>
                <div className="mt-8 pt-6 border-t border-[#2C2A29]/10 space-y-3">
                  <label
                    htmlFor="sendCopyEmailCheckboxJapanese"
                    className="inline-flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    <div
                      className={`size-4 rounded-sm border flex items-center justify-center transition-colors ${
                        wantEmailCopy ? "bg-[#A3433C] border-[#A3433C]" : "bg-transparent border-[#2C2A29]/30"
                      }`}
                    >
                      {wantEmailCopy && <span className="text-[#F7F0E5] text-[10px] font-bold leading-none">✓</span>}
                    </div>
                    <input
                      id="sendCopyEmailCheckboxJapanese"
                      type="checkbox"
                      checked={wantEmailCopy}
                      onChange={(e) => setWantEmailCopy(e.target.checked)}
                      className="sr-only"
                    />
                    <span className="text-[14px] font-sans font-medium text-[#6D6864]">
                      Send me a confirmation copy of my responses via email
                    </span>
                  </label>

                  {wantEmailCopy && (
                    <div className="pt-2 animate-in fade-in duration-200">
                      <input
                        type="email"
                        placeholder="Enter your email address..."
                        value={responseEmail}
                        onChange={(e) => setResponseEmail(e.target.value)}
                        required={wantEmailCopy}
                        className="w-full h-11 px-4 text-sm font-sans rounded-xl border border-[#2C2A29]/20 bg-[#F7F0E5]/50 focus:outline-none focus:border-[#A3433C] focus:ring-1 focus:ring-[#A3433C] transition-all placeholder:text-[#9A9591]"
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {submitError && (
              <div
                role="alert"
                aria-live="polite"
                className="mt-6 p-4 rounded-[11px] bg-[#A3433C]/10 border border-[#A3433C]/30 text-[#A3433C] flex items-start justify-between gap-3 text-sm font-sans"
              >
                <div className="flex items-start gap-2.5">
                  <div className="size-5 shrink-0 mt-0.5 text-[#A3433C] font-serif font-medium flex items-center justify-center">!</div>
                  <div>
                    <p className="font-semibold text-[#8D3833]">Unable to submit</p>
                    <p className="text-xs text-[#A3433C]/90 mt-0.5">{submitError}</p>
                  </div>
                </div>
              </div>
            )}

            {sortedFields.length > 0 && (
              <div className="mt-14 mb-12">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-15 rounded-xl flex items-center justify-center gap-3 bg-[#A3433C] hover:bg-[#8D3833] text-[#F7F0E5] text-[18px] font-serif font-medium transition-all duration-300 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed group shadow-[0_4px_12px_rgba(163,67,60,0.15)] hover:shadow-[0_6px_16px_rgba(163,67,60,0.25)]"
                >
                  {isSubmitting ? (
                    <span className="size-5 rounded-full border-2 border-[#F7F0E5]/30 border-t-[#F7F0E5] animate-spin" />
                  ) : (
                    <>
                      Submit
                      <span className="ml-1 font-sans transition-transform duration-300 group-hover:translate-x-1.5 opacity-90 font-light">→</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          {/* Footer Inside Card */}
          <div className="mt-8 flex flex-col items-center justify-center space-y-5 text-center">
            <p className="text-[#9A9591] text-[14px] font-sans font-medium">
              Small conversations can lead to great things.
            </p>
            <div className="w-10 h-px bg-[#B74C45]/60" />
            <div className="flex flex-col items-center">
              <span className="text-[#6D6864] text-[15px] tracking-widest mb-1.5 font-serif">また、どこかで</span>
              <span className="text-[#9A9591] text-[10px] tracking-[0.15em] font-sans font-semibold uppercase">MATA, DOKOKADE</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
