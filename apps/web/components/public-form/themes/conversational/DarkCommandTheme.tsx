"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { ConversationalThemeProps } from "~/components/public-form/types";
import { ImageKitUploader } from "~/components/public-form/ImageKitUploader";

export function DarkCommandTheme({
  form,
  sortedFields,
  isSubmitting,
  onSubmit,
  handleSubmit,
  setValue,
  watch,
  renderSubmitError,
  wantEmailCopy,
  setWantEmailCopy,
  responseEmail,
  setResponseEmail,
  isEmbedMode,
}: ConversationalThemeProps) {
  const formValues = watch();
  const formValuesRef = useRef(formValues);
  formValuesRef.current = formValues;

  const totalQuestions = sortedFields.length;

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [currentInput, setCurrentInput] = useState<string>("");
  const [multiSelectValues, setMultiSelectValues] = useState<string[]>([]);
  const [checkboxState, setCheckboxState] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const currentField = sortedFields[currentStepIndex];

  // Ensure currentStepIndex stays within bounds when fields change
  useEffect(() => {
    if (currentStepIndex >= totalQuestions && totalQuestions > 0) {
      setCurrentStepIndex(Math.max(0, totalQuestions - 1));
    }
  }, [currentStepIndex, totalQuestions]);

  // Initialize input and intermediate states when currentStepIndex changes
  useEffect(() => {
    if (!currentField) return;
    const existingVal = formValuesRef.current[currentField.id];

    if (currentField.type === "MULTI_SELECT") {
      setMultiSelectValues(Array.isArray(existingVal) ? existingVal : []);
      setCurrentInput("");
    } else if (currentField.type === "CHECKBOX") {
      setCheckboxState(Boolean(existingVal));
      setCurrentInput("");
    } else if (existingVal !== undefined && existingVal !== null) {
      setCurrentInput(String(existingVal));
    } else {
      setCurrentInput("");
    }
    setValidationError(null);
  }, [currentStepIndex, currentField?.id, currentField]);

  // Focus input helper: unconditionally focuses the active input element
  const focusInput = useCallback(() => {
    if (currentField?.type === "LONG_TEXT") {
      textareaRef.current?.focus();
    } else {
      inputRef.current?.focus();
    }
  }, [currentField?.type]);

  // Auto-focus on desktop on mount/step change and scroll terminal to bottom
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      focusInput();
    }
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentStepIndex, isCompleted, focusInput]);

  // Handle committing the current answer with full schema validation & logic jump support
  const commitAnswer = (val: string | boolean | string[] | number) => {
    if (!currentField) return;

    // 1. Required validation
    if (currentField.isRequired) {
      if (
        val === undefined ||
        val === null ||
        val === "" ||
        val === false ||
        (Array.isArray(val) && val.length === 0)
      ) {
        setValidationError("This field is required. Please provide a valid answer.");
        return;
      }
    }

    // 2. Format validations if value is provided
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      const valStr = String(val).trim();

      if (currentField.type === "EMAIL") {
        const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
        if (!emailRegex.test(valStr)) {
          setValidationError("Please enter a valid email address (e.g. name@domain.com).");
          return;
        }
      }

      if (currentField.type === "URL") {
        const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;
        if (!urlRegex.test(valStr)) {
          setValidationError("Please enter a valid website URL (e.g. https://example.com).");
          return;
        }
      }

      if (currentField.type === "NUMBER") {
        if (isNaN(Number(valStr))) {
          setValidationError("Please enter a valid numeric value.");
          return;
        }
      }
    }

    setValidationError(null);
    setValue(currentField.id, val, { shouldValidate: true });
    setCurrentInput("");

    // Check conversational skip-logic rules
    const rawRules = currentField.logicRules;
    let rules: Array<{ condition: string; value: string; targetFieldId: string }> = [];
    if (typeof rawRules === "string") {
      try {
        rules = JSON.parse(rawRules);
      } catch {
        // ignore malformed JSON
      }
    } else if (Array.isArray(rawRules)) {
      rules = rawRules as Array<{ condition: string; value: string; targetFieldId: string }>;
    }

    if (rules.length > 0) {
      for (const r of rules) {
        let match = false;
        if (r.condition === "equals" && String(val) === String(r.value)) match = true;
        if (r.condition === "notEquals" && String(val) !== String(r.value)) match = true;
        if (match && r.targetFieldId) {
          const targetIdx = sortedFields.findIndex((f) => f.id === r.targetFieldId);
          if (targetIdx !== -1) {
            setCurrentStepIndex(targetIdx);
            return;
          }
        }
      }
    }

    if (currentStepIndex + 1 < totalQuestions) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handleToggleMultiSelect = (opt: string) => {
    setMultiSelectValues((prev) => {
      const next = prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt];
      return next;
    });
    setValidationError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      // In textarea, Shift+Enter inserts newline, plain Enter or Cmd/Ctrl+Enter commits answer
      if (currentField?.type === "LONG_TEXT" && e.shiftKey) {
        return;
      }
      e.preventDefault();

      if (isCompleted) {
        handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])();
        return;
      }

      if (!currentField) return;

      const trimmed = currentInput.trim();

      // 1. MULTI_SELECT handling
      if (currentField.type === "MULTI_SELECT") {
        const opts = currentField.options || [];
        if (trimmed) {
          const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
          const newSelected = new Set(multiSelectValues);

          for (const token of tokens) {
            const num = parseInt(token, 10);
            if (!isNaN(num) && num >= 1 && num <= opts.length && opts[num - 1]) {
              newSelected.add(opts[num - 1]!);
            } else {
              const matched = opts.find((o) => o.toLowerCase() === token.toLowerCase());
              if (matched) newSelected.add(matched);
            }
          }

          const finalList = Array.from(newSelected);
          if (finalList.length > 0) {
            commitAnswer(finalList);
            return;
          }
        }

        if (multiSelectValues.length > 0 || !currentField.isRequired) {
          commitAnswer(multiSelectValues);
          return;
        }

        setValidationError("Please select at least one option by clicking or typing option numbers (e.g. 1, 2).");
        return;
      }

      // 2. YES_NO handling
      if (currentField.type === "YES_NO") {
        const lower = trimmed.toLowerCase();
        if (["1", "y", "yes", "true"].includes(lower)) {
          commitAnswer("Yes");
          return;
        }
        if (["2", "n", "no", "false"].includes(lower)) {
          commitAnswer("No");
          return;
        }
        if (!trimmed && !currentField.isRequired) {
          commitAnswer("");
          return;
        }
        setValidationError("Please type '1' or 'y' for Yes, '2' or 'n' for No.");
        return;
      }

      // 3. SINGLE_SELECT & RADIO handling
      if (currentField.type === "SINGLE_SELECT" || currentField.type === "RADIO") {
        const opts = currentField.options || [];
        const num = parseInt(trimmed, 10);
        const selectedOption = opts[num - 1];
        if (!isNaN(num) && num >= 1 && num <= opts.length && selectedOption !== undefined) {
          commitAnswer(selectedOption);
          return;
        }

        const matched = opts.find((o) => o.toLowerCase() === trimmed.toLowerCase());
        if (matched) {
          commitAnswer(matched);
          return;
        }

        if (!trimmed && !currentField.isRequired) {
          commitAnswer("");
          return;
        }

        if (opts.length > 0) {
          setValidationError(`Please enter a number between 1 and ${opts.length}, or type the option name.`);
          return;
        }
      }

      // 4. RATING handling
      if (currentField.type === "RATING") {
        const opts = currentField.options?.length ? currentField.options : ["1", "2", "3", "4", "5"];
        const num = parseInt(trimmed, 10);
        if (!isNaN(num) && num >= 1 && num <= opts.length) {
          commitAnswer(num);
          return;
        }
        if (!trimmed && !currentField.isRequired) {
          commitAnswer("");
          return;
        }
        setValidationError(`Please enter a rating score between 1 and ${opts.length}.`);
        return;
      }

      // 5. CHECKBOX handling
      if (currentField.type === "CHECKBOX") {
        const lower = trimmed.toLowerCase();
        if (["y", "yes", "true", "1", "agree", "check"].includes(lower)) {
          commitAnswer(true);
          return;
        }
        if (["n", "no", "false", "0", "uncheck"].includes(lower)) {
          commitAnswer(false);
          return;
        }
        if (!trimmed) {
          commitAnswer(checkboxState);
          return;
        }
      }

      // 6. DATE handling
      if (currentField.type === "DATE") {
        if (trimmed.toLowerCase() === "today") {
          const todayStr = new Date().toISOString().split("T")[0]!;
          commitAnswer(todayStr);
          return;
        }
        commitAnswer(trimmed);
        return;
      }

      // 7. TIME handling
      if (currentField.type === "TIME") {
        if (trimmed.toLowerCase() === "now") {
          const now = new Date();
          const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
          commitAnswer(timeStr);
          return;
        }
        commitAnswer(trimmed);
        return;
      }

      commitAnswer(trimmed);
    }
  };

  /* Authentic terminal prompt line: green user@host, yellow path, cyan branch, white $ */
  const renderPromptLine = (path: string = "~/form") => (
    <span className="select-none inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono flex-wrap">
      <span className="text-chart-2 font-semibold">user@riven</span>
      <span className="text-[#eab308] font-semibold">{path}</span>
      <span className="text-[#06b6d4] font-semibold">(main)</span>
      <span className="text-white font-bold">$</span>
    </span>
  );

  return (
    <div
      onClick={focusInput}
      className={`${
        isEmbedMode ? "min-h-0 p-2 sm:p-4" : "min-h-screen p-4 sm:p-8 md:p-10"
      } w-full bg-[#000000] text-[#e2e8f0] font-mono text-sm sm:text-base leading-relaxed cursor-text selection:bg-chart-2/30 selection:text-chart-2`}
    >
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Top welcome line */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {renderPromptLine("~")}
            <span className="text-white font-bold">riven init</span>
          </div>

          {/* ASCII Banner & Form Header */}
          <div className="text-[#e2e8f0] space-y-2 pt-2">
            <pre className="text-chart-2 text-xs sm:text-sm font-mono overflow-x-auto whitespace-pre leading-tight select-none">
{`
 ___  _                    
| _ \\(_)__ __ ___  _ _     
|   /| |\\ V // -_)| ' \\    
|_|_\\|_| \\_/ \\___||_||_|   
`}
            </pre>
            <div className="font-bold text-white text-base sm:text-lg">
              {form.title}
            </div>
            {form.description && (
              <div className="text-zinc-400 text-xs sm:text-sm">
                ----
                <br />
                {form.description}
              </div>
            )}
            <div className="text-zinc-400 text-xs">
              ----
              <br />
              Total Questions: {totalQuestions} • Answer each prompt sequentially.
            </div>
          </div>
        </div>

        {/* Previous Answered Questions Stream */}
        {sortedFields.slice(0, currentStepIndex).map((field, idx) => {
          const val = formValues[field.id];
          let displayVal = val !== undefined && val !== null && String(val) !== "" ? String(val) : "<skipped>";
          if (Array.isArray(val)) displayVal = val.length > 0 ? val.join(", ") : "<empty>";
          if (typeof val === "boolean") displayVal = val ? "[X] Yes / Checked" : "[ ] No / Unchecked";

          return (
            <div key={field.id} className="space-y-1 pt-2">
              <div className="text-zinc-300">
                <span className="text-chart-2 font-bold">[{idx + 1}/{totalQuestions}]</span>{" "}
                <span className="text-white">{field.label}</span>
                {field.isRequired && <span className="text-rose-400 ml-1">*</span>}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {renderPromptLine("~/form")}
                <span className="text-chart-2 font-bold">{displayVal}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentStepIndex(idx);
                    setIsCompleted(false);
                  }}
                  className="text-xs text-[#eab308] hover:underline ml-3 cursor-pointer opacity-80 hover:opacity-100"
                >
                  [edit]
                </button>
              </div>
            </div>
          );
        })}

        {/* Current Active Question Prompt */}
        {!isCompleted && totalQuestions === 0 && (
          <div className="space-y-2 pt-3">
            <div className="text-rose-400">
              error: no_fields_configured
              <br />
              <span className="text-zinc-500">{"// Please add fields to this form to proceed."}</span>
            </div>
          </div>
        )}

        {!isCompleted && currentField && (
          <div className="space-y-2 pt-3">
            {/* Question Text */}
            <div className="text-zinc-200">
              <span className="text-chart-2 font-bold">[{currentStepIndex + 1}/{totalQuestions}]</span>{" "}
              <span className="text-white font-bold">{currentField.label}</span>
              {currentField.isRequired && <span className="text-rose-400 ml-1">*</span>}
              {!currentField.isRequired && <span className="text-zinc-500 text-xs ml-2">(optional)</span>}
            </div>

            {currentField.description && (
              <div className="text-zinc-400 text-xs pl-6">
                {currentField.description}
              </div>
            )}

            {/* 1. SINGLE_SELECT & RADIO options */}
            {(currentField.type === "SINGLE_SELECT" || currentField.type === "RADIO") && (
              <div className="pl-6 space-y-1.5 text-zinc-300 text-xs sm:text-sm">
                {(currentField.options || []).map((opt, optIdx) => (
                  <div
                    key={opt}
                    onClick={() => commitAnswer(opt)}
                    className="hover:text-chart-2 cursor-pointer transition-colors flex items-center gap-2"
                  >
                    <span className="text-[#eab308] font-bold">[{optIdx + 1}]</span>
                    <span>{opt}</span>
                  </div>
                ))}
                <div className="text-zinc-500 text-xs pt-1">
                  {"// Click option or type number (1-"}{(currentField.options || []).length}{") and press Enter"}
                </div>
              </div>
            )}

            {/* 2. YES_NO options */}
            {currentField.type === "YES_NO" && (
              <div className="pl-6 space-y-1.5 text-zinc-300 text-xs sm:text-sm">
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => commitAnswer("Yes")}
                    className="hover:text-chart-2 cursor-pointer transition-colors flex items-center gap-2 border border-zinc-700 hover:border-chart-2 px-3 py-1.5 rounded"
                  >
                    <span className="text-[#eab308] font-bold">[1]</span>
                    <span className="font-bold text-white">Yes</span>
                  </div>
                  <div
                    onClick={() => commitAnswer("No")}
                    className="hover:text-chart-2 cursor-pointer transition-colors flex items-center gap-2 border border-zinc-700 hover:border-chart-2 px-3 py-1.5 rounded"
                  >
                    <span className="text-[#eab308] font-bold">[2]</span>
                    <span className="font-bold text-white">No</span>
                  </div>
                </div>
                <div className="text-zinc-500 text-xs pt-1">
                  {"// Click above, or type 'y'/'1' for Yes, 'n'/'2' for No, then press Enter"}
                </div>
              </div>
            )}

            {/* 3. MULTI_SELECT options */}
            {currentField.type === "MULTI_SELECT" && (
              <div className="pl-6 space-y-2 text-zinc-300 text-xs sm:text-sm">
                <div className="space-y-1.5">
                  {(currentField.options || []).map((opt, optIdx) => {
                    const isChecked = multiSelectValues.includes(opt);
                    return (
                      <div
                        key={opt}
                        onClick={() => handleToggleMultiSelect(opt)}
                        className={`cursor-pointer transition-colors flex items-center gap-2 ${
                          isChecked ? "text-chart-2 font-bold" : "hover:text-chart-2"
                        }`}
                      >
                        <span className="text-[#eab308] font-bold">[{optIdx + 1}]</span>
                        <span className={isChecked ? "text-chart-2 font-bold" : "text-zinc-600"}>
                          [{isChecked ? "X" : " "}]
                        </span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => commitAnswer(multiSelectValues)}
                    className="px-3 py-1 bg-chart-2 text-black font-bold text-xs rounded hover:bg-[#4ade80] transition-colors cursor-pointer"
                  >
                    [Confirm Selection ({multiSelectValues.length})]
                  </button>
                  <span className="text-zinc-500 text-xs">
                    or type numbers (e.g. 1, 3) and press Enter
                  </span>
                </div>
              </div>
            )}

            {/* 4. RATING options */}
            {currentField.type === "RATING" && (
              <div className="pl-6 space-y-2 text-zinc-300 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => commitAnswer(star)}
                      className="px-3 py-1.5 border border-zinc-700 hover:border-chart-2 hover:text-chart-2 rounded text-xs font-bold transition-colors cursor-pointer text-white"
                    >
                      [{star} / 5]
                    </button>
                  ))}
                </div>
                <div className="text-zinc-500 text-xs">
                  {"// Click a score above or type 1-5 and press Enter"}
                </div>
              </div>
            )}

            {/* 5. CHECKBOX (Single boolean) */}
            {currentField.type === "CHECKBOX" && (
              <div className="pl-6 space-y-2 text-zinc-300 text-xs sm:text-sm">
                <div
                  onClick={() => setCheckboxState(!checkboxState)}
                  className="cursor-pointer flex items-center gap-2 hover:text-chart-2 select-none"
                >
                  <span className="text-chart-2 font-bold">
                    [{checkboxState ? "X" : " "}]
                  </span>
                  <span className="text-white font-medium">{currentField.label}</span>
                </div>
                <div className="flex items-center gap-3 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => commitAnswer(checkboxState)}
                    className="px-3 py-1 bg-chart-2 text-black font-bold text-xs rounded hover:bg-[#4ade80] transition-colors cursor-pointer"
                  >
                    [Confirm: {checkboxState ? "Checked" : "Unchecked"} (Enter)]
                  </button>
                  <span className="text-zinc-500 text-xs">
                    {"or type 'y' / 'n' and press Enter"}
                  </span>
                </div>
              </div>
            )}

            {/* 6. DATE helper */}
            {currentField.type === "DATE" && (
              <div className="pl-6 flex items-center gap-2 text-xs flex-wrap">
                <input
                  ref={dateInputRef}
                  type="date"
                  onChange={(e) => {
                    if (e.target.value) {
                      commitAnswer(e.target.value);
                    }
                  }}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => dateInputRef.current?.showPicker ? dateInputRef.current.showPicker() : dateInputRef.current?.focus()}
                  className="px-2.5 py-1 border border-zinc-700 hover:border-chart-2 text-chart-2 rounded text-xs cursor-pointer"
                >
                  [Open Calendar]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const todayStr = new Date().toISOString().split("T")[0]!;
                    commitAnswer(todayStr);
                  }}
                  className="px-2.5 py-1 border border-zinc-700 hover:border-[#06b6d4] text-[#06b6d4] rounded text-xs cursor-pointer"
                >
                  [Set Today]
                </button>
                <span className="text-zinc-500">{"// or type YYYY-MM-DD"}</span>
              </div>
            )}

            {/* 7. TIME helper */}
            {currentField.type === "TIME" && (
              <div className="pl-6 flex items-center gap-2 text-xs flex-wrap">
                <input
                  ref={timeInputRef}
                  type="time"
                  onChange={(e) => {
                    if (e.target.value) {
                      commitAnswer(e.target.value);
                    }
                  }}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => timeInputRef.current?.showPicker ? timeInputRef.current.showPicker() : timeInputRef.current?.focus()}
                  className="px-2.5 py-1 border border-zinc-700 hover:border-chart-2 text-chart-2 rounded text-xs cursor-pointer"
                >
                  [Open Time]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
                    commitAnswer(timeStr);
                  }}
                  className="px-2.5 py-1 border border-zinc-700 hover:border-[#06b6d4] text-[#06b6d4] rounded text-xs cursor-pointer"
                >
                  [Set Now]
                </button>
                <span className="text-zinc-500">{"// or type HH:MM"}</span>
              </div>
            )}

            {/* 8. FILE_UPLOAD */}
            {currentField.type === "FILE_UPLOAD" && (
              <div className="pl-6 py-2">
                <ImageKitUploader
                  fieldKey={currentField.id}
                  fieldLabel={currentField.label}
                  isRequired={currentField.isRequired}
                  options={currentField.options}
                  templateId="dark-command"
                  value={formValues[currentField.id] || ""}
                  onChange={(urls) => {
                    commitAnswer(urls);
                  }}
                />
              </div>
            )}

            {/* Active CLI Input Prompt */}
            {currentField.type !== "FILE_UPLOAD" && (
              <div className="flex flex-col gap-1 pt-1">
                <div className="flex items-start gap-1.5">
                  {renderPromptLine("~/form")}
                  
                  {currentField.type === "LONG_TEXT" ? (
                    <div className="flex-1 flex flex-col gap-1">
                      <textarea
                        ref={textareaRef}
                        rows={3}
                        value={currentInput}
                        onChange={(e) => {
                          setCurrentInput(e.target.value);
                          setValidationError(null);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder={currentField.placeholder ?? "Type response (Shift+Enter for newline, Enter to submit)..."}
                        className="w-full bg-transparent text-white font-mono text-sm sm:text-base focus:outline-none placeholder:text-zinc-600 caret-chart-2 resize-y"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => commitAnswer(currentInput.trim())}
                          className="px-2.5 py-0.5 bg-chart-2 text-black font-bold text-xs rounded hover:bg-[#4ade80] transition-colors cursor-pointer w-fit"
                        >
                          [Submit Response (Enter)]
                        </button>
                        <span className="text-zinc-500 text-xs">{"// Shift+Enter for new line"}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        ref={inputRef}
                        type={
                          currentField.type === "PASSWORD" && !showPassword
                            ? "password"
                            : currentField.type === "EMAIL"
                              ? "email"
                              : currentField.type === "NUMBER"
                                ? "number"
                                : "text"
                        }
                        value={currentInput}
                        onChange={(e) => {
                          setCurrentInput(e.target.value);
                          setValidationError(null);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder={
                          currentField.placeholder
                            ? currentField.placeholder
                            : currentField.type === "EMAIL"
                              ? "name@domain.com (press Enter)..."
                              : currentField.type === "URL"
                                ? "https://example.com (press Enter)..."
                                : currentField.type === "PHONE"
                                  ? "+1 (555) 000-0000 (press Enter)..."
                                  : currentField.type === "NUMBER"
                                    ? "Enter number (press Enter)..."
                                    : currentField.type === "DATE"
                                      ? "YYYY-MM-DD or type 'today'..."
                                      : currentField.type === "TIME"
                                        ? "HH:MM (e.g. 14:30) or type 'now'..."
                                        : currentField.type === "MULTI_SELECT"
                                          ? "Type option numbers (e.g. 1, 3) or press Enter to confirm..."
                                          : currentField.type === "YES_NO"
                                            ? "Type '1' (Yes), '2' (No), or 'y'/'n'..."
                                            : currentField.type === "RADIO" || currentField.type === "SINGLE_SELECT"
                                              ? "Type option number (e.g. 1, 2) or option name..."
                                              : currentField.type === "RATING"
                                                ? "Type rating 1-5..."
                                                : currentField.type === "PASSWORD"
                                                  ? "Enter password (press Enter)..."
                                                  : "Type answer and press Enter..."
                        }
                        autoComplete="off"
                        spellCheck="false"
                        className="flex-1 bg-transparent text-white font-mono text-sm sm:text-base focus:outline-none placeholder:text-zinc-600 caret-chart-2"
                      />
                      {currentField.type === "PASSWORD" && (
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-xs text-zinc-400 hover:text-white cursor-pointer px-1"
                        >
                          [{showPassword ? "hide" : "show"}]
                        </button>
                      )}
                      <span className="inline-block w-2.5 h-4 bg-chart-2 animate-pulse shrink-0" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Validation Error Message */}
            {validationError && (
              <div className="text-rose-400 text-xs pl-6 pt-1">
                error: {validationError}
              </div>
            )}
          </div>
        )}

        {/* All Questions Completed - Review Manifest & Submission */}
        {isCompleted && (
          <div className="space-y-4 pt-4 border-t border-zinc-800 animate-in fade-in duration-150">
            <div className="text-chart-2 font-bold text-xs sm:text-sm">
              <div className="border-b border-chart-2 border-dashed my-1.5 w-full opacity-80" />
              <span>ALL QUESTIONS COMPLETED - READY FOR TRANSMISSION</span>
              <div className="border-b border-chart-2 border-dashed my-1.5 w-full opacity-80" />
            </div>

            <div className="space-y-1 text-xs sm:text-sm text-zinc-300">
              {sortedFields.map((f, i) => {
                const val = formValues[f.id];
                return (
                  <div key={f.id} className="flex items-center justify-between gap-4 py-0.5">
                    <span className="text-zinc-400 truncate">
                      [{i + 1}] {f.label}:
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-chart-2 font-bold truncate max-w-xs sm:max-w-md">
                        {val ? String(val) : "<empty>"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentStepIndex(i);
                          setIsCompleted(false);
                        }}
                        className="text-[#eab308] hover:underline text-xs cursor-pointer ml-2"
                      >
                        [edit]
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Email receipt checkbox */}
            <div className="pt-2">
              <label
                htmlFor="terminalEmailCopy"
                className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-zinc-300"
              >
                <input
                  id="terminalEmailCopy"
                  type="checkbox"
                  checked={wantEmailCopy}
                  onChange={(e) => setWantEmailCopy(e.target.checked)}
                  className="accent-chart-2 size-3.5 cursor-pointer"
                />
                <span>Receive email copy of this transmission</span>
              </label>

              {wantEmailCopy && (
                <div className="flex items-center gap-2 pt-2 text-xs">
                  <span className="text-chart-2">email:</span>
                  <input
                    type="email"
                    value={responseEmail}
                    onChange={(e) => setResponseEmail(e.target.value)}
                    placeholder="developer@domain.com"
                    className="bg-transparent border-b border-zinc-700 text-white font-mono focus:outline-none focus:border-chart-2 px-1 py-0.5 text-xs w-64"
                  />
                </div>
              )}
            </div>

            {renderSubmitError()}

            {/* Final Execution Prompt */}
            <div className="pt-2">
              <div className="flex items-center gap-2 flex-wrap">
                {renderPromptLine("~/form")}
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmit(onSubmit as Parameters<typeof handleSubmit>[0])}
                  className="text-white hover:text-chart-2 font-bold cursor-pointer underline decoration-chart-2 decoration-dashed underline-offset-4 disabled:opacity-50"
                >
                  {isSubmitting ? "transmitting payload..." : "submit transmission (press Enter or click)"}
                </button>
              </div>
            </div>
          </div>
        )}

        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
