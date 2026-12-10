"use client";

import React, { useEffect, useState, useRef, memo } from "react";
import { Settings2, Trash2, Plus, X, Check, Sliders, FileText, Eye, AlertTriangle, UploadCloud } from "lucide-react";
import { FieldRowData, FIELD_CATALOG, VisibilityRule } from "./types";
import type { FormThemeConfig } from "~/components/public-form/FormThemeContext";
import { detectCircularDependency } from "~/lib/evaluator";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Checkbox } from "~/components/ui/checkbox";
import { Label } from "~/components/ui/label";
import { Button } from "~/components/ui/button";
import { CANONICAL_THEMES, type TemplateId } from "~/lib/templates";

interface PropertyInspectorProps {
  selectedField: FieldRowData | null;
  allFields?: FieldRowData[];
  formTitle?: string;
  formDescription?: string;
  presentationMode?: string | null;
  formTheme?: FormThemeConfig | null;
  saveStatus?: "saved" | "saving" | "unsaved" | "error";
  onUpdateField: (fieldId: string, updates: Partial<FieldRowData>) => Promise<void>;
  onDeleteField: (fieldId: string) => Promise<void>;
  onUpdateFormInfo?: (updates: { title?: string; description?: string; presentationMode?: string; theme?: FormThemeConfig }) => Promise<void>;
}

/* ==========================================
 * 1. Form Settings Inspector (No Field Selected)
 * ========================================== */
const FormSettingsInspector = memo(function FormSettingsInspector({
  formTitle = "",
  formDescription = "",
  presentationMode = "classic",
  formTheme,
  saveStatus = "saved",
  onUpdateFormInfo,
}: {
  formTitle: string;
  formDescription: string;
  presentationMode?: string | null;
  formTheme?: FormThemeConfig | null;
  saveStatus?: "saved" | "saving" | "unsaved" | "error";
  onUpdateFormInfo?: (updates: { title?: string; description?: string; presentationMode?: string; theme?: FormThemeConfig }) => Promise<void>;
}) {
  const [title, setTitle] = useState(formTitle);
  const [description, setDescription] = useState(formDescription);
  const [currentMode, setCurrentMode] = useState(presentationMode || "classic");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    formTheme?.templateId || (presentationMode === "conversational" ? "typeform-modern" : "modern-minimal")
  );

  const titleSaveTimer = useRef<NodeJS.Timeout | null>(null);
  const descSaveTimer = useRef<NodeJS.Timeout | null>(null);
  const onUpdateFormInfoRef = useRef(onUpdateFormInfo);

  useEffect(() => {
    onUpdateFormInfoRef.current = onUpdateFormInfo;
  }, [onUpdateFormInfo]);

  useEffect(() => {
    setTitle(formTitle);
  }, [formTitle]);

  useEffect(() => {
    setDescription(formDescription);
  }, [formDescription]);

  useEffect(() => {
    if (presentationMode) {
      setCurrentMode(presentationMode);
    }
  }, [presentationMode]);

  useEffect(() => {
    if (formTheme?.templateId) {
      setSelectedTemplateId(formTheme.templateId);
    }
  }, [formTheme?.templateId]);

  useEffect(() => {
    return () => {
      if (titleSaveTimer.current) clearTimeout(titleSaveTimer.current);
      if (descSaveTimer.current) clearTimeout(descSaveTimer.current);
    };
  }, []);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (titleSaveTimer.current) clearTimeout(titleSaveTimer.current);
    titleSaveTimer.current = setTimeout(() => {
      onUpdateFormInfoRef.current?.({ title: val });
    }, 400);
  };

  const handleDescriptionChange = (val: string) => {
    setDescription(val);
    if (descSaveTimer.current) clearTimeout(descSaveTimer.current);
    descSaveTimer.current = setTimeout(() => {
      onUpdateFormInfoRef.current?.({ description: val });
    }, 400);
  };

  const handlePresentationModeChange = (mode: string) => {
    setCurrentMode(mode);
    const validTemplates = mode === "conversational" ? conversationalTemplates : classicTemplates;
    const isCurrentValid = validTemplates.some((t) => t.id === selectedTemplateId);

    if (!isCurrentValid) {
      const defaultTplId = mode === "conversational" ? "typeform-modern" : "modern-minimal";
      setSelectedTemplateId(defaultTplId);
      const canonical = CANONICAL_THEMES[defaultTplId as TemplateId];
      onUpdateFormInfoRef.current?.({
        presentationMode: mode,
        theme: canonical ? { ...canonical, templateId: defaultTplId } : undefined,
      });
    } else {
      onUpdateFormInfoRef.current?.({ presentationMode: mode });
    }
  };

  const handleTemplateChange = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const canonical = CANONICAL_THEMES[tplId as TemplateId];
    if (canonical) {
      onUpdateFormInfoRef.current?.({
        theme: {
          ...canonical,
          templateId: tplId,
        },
      });
    }
  };

  const classicTemplates = [
    { id: "modern-minimal", label: "Minimal" },
    { id: "neo-brutalist", label: "Brutal" },
    { id: "sketch", label: "Sketch" },
    { id: "corporate", label: "Corporate" },
    { id: "classic-japanese", label: "Japanese" },
  ];

  const conversationalTemplates = [
    { id: "neo-brutalist", label: "Brutal" },
    { id: "dark-command", label: "Terminal" },
    { id: "typeform-modern", label: "Centered" },
    { id: "sketch", label: "Sketch" },
    { id: "minimal-float", label: "Aerial" },
  ];

  const activeTemplates = currentMode === "conversational" ? conversationalTemplates : classicTemplates;

  return (
    <aside className="w-80 shrink-0 border-l border-[rgba(241,239,234,0.07)] bg-[#131618] backdrop-blur-2xl h-full flex flex-col overflow-hidden">
      {/* Panel Header */}
      <div className="p-4 border-b border-[rgba(241,239,234,0.07)] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-7 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] text-[#D83A1E]">
            <Sliders className="size-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-[#F1EFEA] truncate">Form Settings</span>
            <span className="text-[10px] text-[#626660] font-mono uppercase">
              General Config
            </span>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-[#22272B] text-xs">
        {/* Form Title Input */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#F1EFEA] flex items-center gap-1.5">
            <FileText className="size-3.5 text-[#9A9D96]" />
            <span>Form Title</span>
          </Label>
          <Input
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled Form"
            className="h-8 text-base md:text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] placeholder:text-[#626660] rounded-lg focus-visible:border-[rgba(241,239,234,0.3)]"
          />
          <p className="text-[10px] text-[#626660]">
            Main heading displayed on the canvas and public form page
          </p>
        </div>

        {/* Form Description Textarea */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#F1EFEA]">Form Description</Label>
          <Textarea
            value={description}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            placeholder="Add a short description..."
            className="text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] placeholder:text-[#626660] rounded-lg resize-none h-20 focus-visible:border-[rgba(241,239,234,0.3)]"
          />
          <p className="text-[10px] text-[#626660]">
            Subtext displayed directly beneath the form title
          </p>
        </div>

        {/* Presentation Mode Selector */}
        <div className="space-y-2 pt-3 border-t border-[rgba(241,239,234,0.07)]">
          <Label className="text-xs font-semibold text-[#F1EFEA] flex items-center justify-between">
            <span>Presentation Mode</span>
            <span className="text-[10px] font-mono text-[#626660] uppercase">{currentMode}</span>
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePresentationModeChange("classic")}
              className={`p-2.5 rounded-xl border text-center flex items-center justify-center transition-all cursor-pointer ${
                currentMode === "classic"
                  ? "bg-[#F1EFEA] border-[#F1EFEA] text-[#0D0F10] font-bold shadow-xs"
                  : "bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B]"
              }`}
            >
              <span className="text-xs font-semibold">Classic</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresentationModeChange("conversational")}
              className={`p-2.5 rounded-xl border text-center flex items-center justify-center transition-all cursor-pointer ${
                currentMode === "conversational"
                  ? "bg-[#F1EFEA] border-[#F1EFEA] text-[#0D0F10] font-bold shadow-xs"
                  : "bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B]"
              }`}
            >
              <span className="text-xs font-semibold">Conversational</span>
            </button>
          </div>
        </div>

        {/* Visual Template Selector */}
        <div className="space-y-2 pt-3 border-t border-[rgba(241,239,234,0.07)]">
          <Label className="text-xs font-semibold text-[#F1EFEA] flex items-center justify-between">
            <span>Visual Template Layout</span>
          </Label>
          <div className="space-y-1.5">
            {activeTemplates.map((tpl) => {
              const active = selectedTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleTemplateChange(tpl.id)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    active
                      ? "bg-[#22272B] border-[rgba(241,239,234,0.3)] text-[#F1EFEA] font-semibold shadow-xs"
                      : "bg-[#1A1E21] border-[rgba(241,239,234,0.07)] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B]"
                  }`}
                >
                  <span className="text-xs font-medium">{tpl.label}</span>
                  {active && <Check className="size-3.5 text-[#F1EFEA] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="p-3 border-t border-[rgba(241,239,234,0.07)] bg-[#131618] text-[10px] font-mono flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[#9A9D96]">
          <span className={`size-1.5 rounded-full ${
            saveStatus === "saving"
              ? "bg-indigo-400 animate-pulse"
              : saveStatus === "error"
              ? "bg-rose-400"
              : saveStatus === "unsaved"
              ? "bg-amber-400"
              : "bg-emerald-400"
          }`} />
          <span>
            {saveStatus === "saving"
              ? "Saving changes…"
              : saveStatus === "error"
              ? "Error saving"
              : saveStatus === "unsaved"
              ? "Unsaved changes"
              : "Saved"}
          </span>
        </div>
        <span className="text-[#626660]">Real-time sync</span>
      </div>
    </aside>
  );
});

/* ==========================================
 * 2. Field Properties Inspector (Field Selected)
 * ========================================== */
const FieldPropertiesInspector = memo(function FieldPropertiesInspector({
  selectedField,
  allFields = [],
  saveStatus = "saved",
  onUpdateField,
  onDeleteField,
}: {
  selectedField: FieldRowData;
  allFields?: FieldRowData[];
  saveStatus?: "saved" | "saving" | "unsaved" | "error";
  onUpdateField: (fieldId: string, updates: Partial<FieldRowData>) => Promise<void>;
  onDeleteField: (fieldId: string) => Promise<void>;
}) {
  const [label, setLabel] = useState(selectedField.label || "");
  const [description, setDescription] = useState(selectedField.description || "");
  const [placeholder, setPlaceholder] = useState(selectedField.placeholder || "");
  const [isRequired, setIsRequired] = useState(selectedField.isRequired || false);
  const [options, setOptions] = useState<string[]>(selectedField.options || ["Option 1", "Option 2"]);
  const [logicRules, setLogicRules] = useState<Array<{ condition: string; value: string; targetFieldId: string }>>(
    selectedField.logicRules || []
  );
  const [visibilityRules, setVisibilityRules] = useState<VisibilityRule[]>(
    selectedField.visibilityRules || []
  );
  const [visibilityLogicOperator, setVisibilityLogicOperator] = useState<"AND" | "OR">(
    (selectedField.visibilityLogicOperator as "AND" | "OR") || "AND"
  );
  const [cycleError, setCycleError] = useState<string | null>(null);
  const [compactRuleView, setCompactRuleView] = useState<boolean>(false);

  const saveTimer = useRef<NodeJS.Timeout | null>(null);
  const selectedFieldIdRef = useRef(selectedField.id);
  const onUpdateFieldRef = useRef(onUpdateField);

  useEffect(() => {
    onUpdateFieldRef.current = onUpdateField;
  }, [onUpdateField]);

  // Sync state ONLY when selecting a DIFFERENT field
  useEffect(() => {
    if (selectedField.id !== selectedFieldIdRef.current) {
      selectedFieldIdRef.current = selectedField.id;
      setLabel(selectedField.label || "");
      setDescription(selectedField.description || "");
      setPlaceholder(selectedField.placeholder || "");
      setIsRequired(selectedField.isRequired || false);
      setOptions(selectedField.options || ["Option 1", "Option 2"]);
      setLogicRules(selectedField.logicRules || []);
      setVisibilityRules(selectedField.visibilityRules || []);
      setVisibilityLogicOperator((selectedField.visibilityLogicOperator as "AND" | "OR") || "AND");
      setCycleError(null);
    }
  }, [selectedField]);

  // Preceding fields list (strictly only questions before the selected question)
  const sortedAllFields = [...allFields].sort((a, b) => parseFloat(a.index) - parseFloat(b.index));
  const selectedIndexNum = parseFloat(selectedField.index);
  const precedingFields = sortedAllFields.filter((f) => parseFloat(f.index) < selectedIndexNum);

  const saveVisibilityRules = (rules: VisibilityRule[], op: "AND" | "OR", immediate = true) => {
    const cycleCheck = detectCircularDependency(allFields, selectedField.id, rules);
    if (cycleCheck.hasCycle) {
      setCycleError("Circular visibility dependency detected! Rules form a loop between questions.");
      return;
    }
    setCycleError(null);
    setVisibilityRules(rules);
    setVisibilityLogicOperator(op);
    scheduleSave({ visibilityRules: rules, visibilityLogicOperator: op }, immediate);
  };

  const addVisibilityRule = () => {
    const initialSource = precedingFields[0]?.id || "";
    const nextRules: VisibilityRule[] = [
      ...visibilityRules,
      { sourceFieldId: initialSource, operator: "equals", value: "" },
    ];
    saveVisibilityRules(nextRules, visibilityLogicOperator, true);
  };

  const removeVisibilityRule = (idx: number) => {
    const nextRules = visibilityRules.filter((_, i) => i !== idx);
    saveVisibilityRules(nextRules, visibilityLogicOperator, true);
  };

  const updateVisibilityRule = (idx: number, key: keyof VisibilityRule, val: string, immediate = true) => {
    const nextRules = [...visibilityRules];
    nextRules[idx] = { ...nextRules[idx]!, [key]: val };
    saveVisibilityRules(nextRules, visibilityLogicOperator, immediate);
  };

  const handleLogicOpChange = (op: "AND" | "OR") => {
    setVisibilityLogicOperator(op);
    saveVisibilityRules(visibilityRules, op, true);
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const scheduleSave = (updates: Partial<FieldRowData>, immediate = false) => {
    if (immediate) {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      onUpdateFieldRef.current(selectedField.id, updates);
      return;
    }

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      onUpdateFieldRef.current(selectedField.id, updates);
    }, 400);
  };

  const handleLabelChange = (val: string) => {
    setLabel(val);
    scheduleSave({ label: val, description, placeholder, isRequired, options });
  };

  const handleDescriptionChange = (val: string) => {
    setDescription(val);
    scheduleSave({ label, description: val, placeholder, isRequired, options });
  };

  const handlePlaceholderChange = (val: string) => {
    setPlaceholder(val);
    scheduleSave({ label, description, placeholder: val, isRequired, options });
  };

  const handleIsRequiredChange = (checked: boolean) => {
    setIsRequired(checked);
    scheduleSave({ label, description, placeholder, isRequired: checked, options }, true);
  };

  const addOption = () => {
    const next = [...options, `Option ${options.length + 1}`];
    setOptions(next);
    scheduleSave({ label, description, placeholder, isRequired, options: next }, true);
  };

  const removeOption = (index: number) => {
    const next = options.filter((_, i) => i !== index);
    setOptions(next);
    scheduleSave({ label, description, placeholder, isRequired, options: next }, true);
  };

  const updateOptionText = (index: number, text: string) => {
    const next = [...options];
    next[index] = text;
    setOptions(next);
    scheduleSave({ label, description, placeholder, isRequired, options: next });
  };

  const addLogicRule = () => {
    const next = [...logicRules, { condition: "equals", value: "", targetFieldId: "" }];
    setLogicRules(next);
    scheduleSave({ logicRules: next }, true);
  };

  const removeLogicRule = (index: number) => {
    const next = logicRules.filter((_, i) => i !== index);
    setLogicRules(next);
    scheduleSave({ logicRules: next }, true);
  };

  const updateLogicRule = (
    index: number,
    key: "condition" | "value" | "targetFieldId",
    val: string,
    immediate = false
  ) => {
    const next = [...logicRules];
    if (next[index]) {
      next[index] = { ...next[index], [key]: val };
      setLogicRules(next);
      scheduleSave({ logicRules: next }, immediate);
    }
  };
  const catalogEntry = FIELD_CATALOG.find((item) => item.type === selectedField.type);
  const Icon = catalogEntry?.icon || Settings2;
  const hasOptions = ["SINGLE_SELECT", "MULTI_SELECT"].includes(selectedField.type);
  const hasPlaceholder = !["YES_NO", "CHECKBOX", "RATING", "SINGLE_SELECT", "MULTI_SELECT"].includes(
    selectedField.type
  );

  return (
    <aside className="w-80 shrink-0 border-l border-[rgba(241,239,234,0.07)] bg-[#131618] backdrop-blur-2xl h-full flex flex-col overflow-hidden">
      {/* Panel Header */}
      <div className="p-4 border-b border-[rgba(241,239,234,0.07)] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-7 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] text-[#D83A1E]">
            <Icon className="size-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-[#F1EFEA] truncate">
              {label || selectedField.label}
            </span>
            <span className="text-[10px] text-[#626660] font-mono uppercase">
              {selectedField.type}
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 rounded-lg text-[#9A9D96] hover:text-rose-400 hover:bg-rose-500/10"
          onClick={() => onDeleteField(selectedField.id)}
          title="Delete field"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>

      {/* Settings Form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-[#22272B] text-xs">
        {/* Field Label */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#F1EFEA]">Field Label</Label>
          <Input
            value={label}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="h-8 text-base md:text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg focus-visible:border-[rgba(241,239,234,0.3)]"
          />
        </div>

        {/* Helper Description */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#F1EFEA]">Description / Help Text</Label>
          <Textarea
            value={description}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            placeholder="Subtext shown below the field"
            className="text-base md:text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] placeholder:text-[#626660] rounded-lg resize-none h-18 focus-visible:border-[rgba(241,239,234,0.3)]"
          />
        </div>

        {/* Placeholder */}
        {hasPlaceholder && (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-[#F1EFEA]">Placeholder</Label>
            <Input
              value={placeholder}
              onChange={(e) => handlePlaceholderChange(e.target.value)}
              placeholder="e.g. Enter value..."
              className="h-8 text-base md:text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] placeholder:text-[#626660] rounded-lg focus-visible:border-[rgba(241,239,234,0.3)]"
            />
          </div>
        )}

        {/* Options Manager for Select fields */}
        {hasOptions && (
          <div className="space-y-2.5 pt-2 border-t border-[rgba(241,239,234,0.08)]">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-[#F1EFEA]">Choices / Options</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-[11px] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] rounded-md cursor-pointer"
                onClick={addOption}
              >
                <Plus className="size-3 mr-1" />
                Add
              </Button>
            </div>

            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Input
                    value={opt}
                    onChange={(e) => updateOptionText(idx, e.target.value)}
                    className="h-7 text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-md focus-visible:border-[rgba(241,239,234,0.3)]"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 text-[#626660] hover:text-[#D83A1E] shrink-0 cursor-pointer"
                    onClick={() => removeOption(idx)}
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* File Upload Settings Inspector */}
        {selectedField.type === "FILE_UPLOAD" && (
          <div className="space-y-3 pt-3 border-t border-[rgba(241,239,234,0.08)]">
            <Label className="text-xs font-semibold text-[#F1EFEA] flex items-center gap-1.5">
              <UploadCloud className="size-3.5 text-[#9A9D96]" />
              <span>Upload Restrictions</span>
            </Label>

            {(() => {
              let allowedTypes = "all";
              let maxFileSizeMB = 10;
              let maxFiles = 1;

              if (selectedField.options && selectedField.options.length > 0) {
                for (const opt of selectedField.options) {
                  if (typeof opt === "string" && opt.startsWith("{")) {
                    try {
                      const parsed = JSON.parse(opt);
                      if (parsed.allowedTypes) allowedTypes = parsed.allowedTypes;
                      if (parsed.maxFileSizeMB) maxFileSizeMB = Number(parsed.maxFileSizeMB);
                      if (parsed.maxFiles) maxFiles = Number(parsed.maxFiles);
                    } catch {
                      // Ignore non-JSON option strings
                    }
                  }
                }
              }

              const saveSettings = (k: "allowedTypes" | "maxFileSizeMB" | "maxFiles", v: string | number) => {
                const next = { allowedTypes, maxFileSizeMB, maxFiles, [k]: v };
                scheduleSave({ options: [JSON.stringify(next)] }, true);
              };

              return (
                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-mono text-[#9A9D96]">ALLOWED FILE TYPES</Label>
                    <select
                      value={allowedTypes}
                      onChange={(e) => saveSettings("allowedTypes", e.target.value)}
                      className="w-full h-7 text-xs bg-[#1A1E21] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                    >
                      <option value="all">All File Formats (*)</option>
                      <option value="images">Images Only (JPG, PNG, GIF, WebP)</option>
                      <option value="documents">Documents (PDF, DOCX, XLSX, TXT)</option>
                      <option value="pdf_only">PDF Documents Only (.pdf)</option>
                      <option value="archives">Archives &amp; Compressed (ZIP, RAR, 7Z)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] font-mono text-[#9A9D96]">MAX SIZE (MB)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={maxFileSizeMB}
                        onChange={(e) => saveSettings("maxFileSizeMB", Math.max(1, parseInt(e.target.value) || 10))}
                        className="h-7 text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] font-mono text-[#9A9D96]">MAX FILES COUNT</Label>
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={maxFiles}
                        onChange={(e) => saveSettings("maxFiles", Math.max(1, parseInt(e.target.value) || 1))}
                        className="h-7 text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Visibility Rules Section */}
        <div className="space-y-3 pt-3 border-t border-[rgba(241,239,234,0.08)]">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-[#F1EFEA] flex items-center gap-1.5">
              <Eye className="size-3.5 text-[#9A9D96]" />
              <span>Visibility Rules</span>
            </Label>

            <div className="flex items-center gap-1.5">
              {visibilityRules.length > 1 && (
                <button
                  type="button"
                  onClick={() => setCompactRuleView(!compactRuleView)}
                  className="px-2 py-0.5 rounded-md border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[10px] text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B] transition-all font-mono cursor-pointer"
                  title="Toggle compact summary view"
                >
                  {compactRuleView ? "Expand" : "Chips"}
                </button>
              )}

              {visibilityRules.length > 1 && (
                <div className="flex items-center rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#0D0F10] p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleLogicOpChange("AND")}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                      visibilityLogicOperator === "AND"
                        ? "bg-[#F1EFEA] text-[#0D0F10] font-bold shadow-xs"
                        : "text-[#9A9D96] hover:text-[#F1EFEA]"
                    }`}
                  >
                    ALL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogicOpChange("OR")}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                      visibilityLogicOperator === "OR"
                        ? "bg-[#F1EFEA] text-[#0D0F10] font-bold shadow-xs"
                        : "text-[#9A9D96] hover:text-[#F1EFEA]"
                    }`}
                  >
                    ANY
                  </button>
                </div>
              )}
            </div>
          </div>

          {cycleError && (
            <div className="p-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-[11px] flex items-start gap-2">
              <AlertTriangle className="size-4 text-red-400 shrink-0 mt-0.5" />
              <span>{cycleError}</span>
            </div>
          )}

          {precedingFields.length === 0 ? (
            <div className="p-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-400/80 text-[11px]">
              No preceding questions available. Add questions before this one to create visibility rules.
            </div>
          ) : visibilityRules.length === 0 ? (
            <p className="text-[11px] text-[#626660] italic">
              Always visible. No visibility conditions configured.
            </p>
          ) : compactRuleView && visibilityRules.length > 1 ? (
            <div className="space-y-1.5">
              {visibilityRules.map((rule, vIdx) => {
                const sourceField = precedingFields.find((f) => f.id === rule.sourceFieldId);
                const opLabel = rule.operator?.replace(/_/g, " ") || "equals";
                const valLabel = rule.value || (rule.operator === "is_empty" ? "empty" : "any");

                return (
                  <div
                    key={vIdx}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg border border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-xs hover:border-[rgba(241,239,234,0.25)] transition-all cursor-pointer group"
                    onClick={() => setCompactRuleView(false)}
                    title="Click to expand and edit rule"
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1 text-[11px]">
                      <span className="text-[10px] font-mono font-bold text-[#D83A1E]">
                        {vIdx === 0 ? "IF" : visibilityLogicOperator}
                      </span>
                      <span className="font-medium text-[#F1EFEA] truncate max-w-[90px]">
                        {sourceField?.label || "Question"}
                      </span>
                      <span className="text-[#9A9D96] font-mono text-[10px]">{opLabel}</span>
                      <span className="text-[#F1EFEA] font-semibold truncate max-w-[80px]">
                        &quot;{valLabel}&quot;
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeVisibilityRule(vIdx);
                      }}
                      className="text-[#626660] hover:text-[#D83A1E] p-1 cursor-pointer"
                      title="Remove rule"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibilityRules.map((rule, vIdx) => {
                const sourceField = precedingFields.find((f) => f.id === rule.sourceFieldId);
                const hasNoVal = rule.operator === "is_empty" || rule.operator === "is_not_empty";
                const sourceOptions = sourceField?.options || [];
                const isChoiceType = sourceField?.type === "SINGLE_SELECT" || sourceField?.type === "MULTI_SELECT";

                return (
                  <div key={vIdx} className="p-3 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#F1EFEA] font-mono text-[10px]">
                        {vIdx === 0 ? "IF" : visibilityLogicOperator} QUESTION
                      </span>
                      <button
                        type="button"
                        onClick={() => removeVisibilityRule(vIdx)}
                        className="text-[#626660] hover:text-[#D83A1E] cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>

                    {/* Source Field Dropdown (Preceding fields ONLY) */}
                    <select
                      value={rule.sourceFieldId || ""}
                      onChange={(e) => updateVisibilityRule(vIdx, "sourceFieldId", e.target.value)}
                      className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                    >
                      <option value="">Select preceding question...</option>
                      {precedingFields.map((pf) => (
                        <option key={pf.id} value={pf.id}>
                          {pf.label} ({pf.type})
                        </option>
                      ))}
                    </select>

                    {/* Operator Dropdown */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#9A9D96] font-mono">CONDITION</label>
                      <select
                        value={rule.operator || "equals"}
                        onChange={(e) => updateVisibilityRule(vIdx, "operator", e.target.value)}
                        className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                      >
                        <option value="equals">equals</option>
                        <option value="not_equals">not equals</option>
                        <option value="contains">contains</option>
                        <option value="does_not_contain">does not contain</option>
                        <option value="greater_than">greater than</option>
                        <option value="greater_than_or_equal">greater than or equal</option>
                        <option value="less_than">less than</option>
                        <option value="less_than_or_equal">less than or equal</option>
                        <option value="is_empty">is empty</option>
                        <option value="is_not_empty">is not empty</option>
                      </select>
                    </div>

                    {/* Value Input or Option Select */}
                    {!hasNoVal && (
                      <div className="space-y-1">
                        <label className="text-[10px] text-[#9A9D96] font-mono">COMPARISON VALUE</label>
                        {isChoiceType && sourceOptions.length > 0 ? (
                          <select
                            value={rule.value || ""}
                            onChange={(e) => updateVisibilityRule(vIdx, "value", e.target.value, false)}
                            className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                          >
                            <option value="">Select option value...</option>
                            {sourceOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : sourceField?.type === "YES_NO" ? (
                          <select
                            value={rule.value || ""}
                            onChange={(e) => updateVisibilityRule(vIdx, "value", e.target.value, false)}
                            className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                          >
                            <option value="">Select value...</option>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                          </select>
                        ) : sourceField?.type === "RATING" ? (
                          <select
                            value={rule.value || ""}
                            onChange={(e) => updateVisibilityRule(vIdx, "value", e.target.value, false)}
                            className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)] font-medium"
                          >
                            <option value="">Select rating...</option>
                            <option value="1">1 Star (1)</option>
                            <option value="2">2 Stars (2)</option>
                            <option value="3">3 Stars (3)</option>
                            <option value="4">4 Stars (4)</option>
                            <option value="5">5 Stars (5)</option>
                          </select>
                        ) : (
                          <Input
                            placeholder="e.g. 18 / Yes / John"
                            value={rule.value || ""}
                            onChange={(e) => updateVisibilityRule(vIdx, "value", e.target.value, false)}
                            className="h-7 text-xs bg-[#22272B] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg"
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {precedingFields.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addVisibilityRule}
              className="w-full h-8 text-xs border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] rounded-xl cursor-pointer"
            >
              <Plus className="size-3 mr-1.5 text-[#9A9D96]" />
              <span>Add Visibility Rule</span>
            </Button>
          )}
        </div>

        {/* Logic Rules & Branching Manager */}
        <div className="space-y-3 pt-3 border-t border-[rgba(241,239,234,0.08)]">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-[#F1EFEA] flex items-center gap-1.5">
              <span>Conditional Branching</span>
            </Label>
          </div>

          {logicRules.length === 0 ? (
            <p className="text-[11px] text-[#626660] italic">
              No branching rules. Follows standard sequential flow.
            </p>
          ) : (
            <div className="space-y-2.5">
              {logicRules.map((rule, rIdx) => (
                <div key={rIdx} className="p-3 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#9A9D96]">
                    <span className="font-semibold text-[#F1EFEA]">Rule #{rIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeLogicRule(rIdx)}
                      className="text-[#626660] hover:text-[#D83A1E] cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>

                  {/* Condition Operator Dropdown */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#9A9D96] font-mono">IF ANSWER</label>
                    <select
                      value={rule.condition || "equals"}
                      onChange={(e) => updateLogicRule(rIdx, "condition", e.target.value, true)}
                      className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)]"
                    >
                      <option value="equals">equals</option>
                      <option value="contains">contains</option>
                      <option value="greater_than">is greater than</option>
                      <option value="less_than">is less than</option>
                    </select>
                  </div>

                  {/* Match Value Input */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#9A9D96] font-mono">MATCH VALUE</label>
                    <Input
                      placeholder="e.g. Yes / aman / 5"
                      value={rule.value || ""}
                      onChange={(e) => updateLogicRule(rIdx, "value", e.target.value, false)}
                      className="h-7 text-xs bg-[#22272B] border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg"
                    />
                  </div>

                  {/* Target Question Dropdown */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-[#D83A1E]">JUMP TO QUESTION</label>
                    <select
                      value={rule.targetFieldId || ""}
                      onChange={(e) => updateLogicRule(rIdx, "targetFieldId", e.target.value, true)}
                      className="w-full h-7 text-xs bg-[#22272B] border border-[rgba(241,239,234,0.08)] text-[#F1EFEA] rounded-lg px-2 focus:outline-none focus:border-[rgba(241,239,234,0.3)] font-medium"
                    >
                      <option value="">Select target question...</option>
                      <option value="submit">Submit Form / End</option>
                      {(allFields || [])
                        .filter((f) => f.id !== selectedField.id)
                        .map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label} ({f.type})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addLogicRule}
            className="w-full h-8 text-xs border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] rounded-xl cursor-pointer"
          >
            <Plus className="size-3 mr-1.5 text-[#9A9D96]" />
            <span>Add Branch Rule</span>
          </Button>
        </div>

        {/* Required Field Checkbox */}
        <div className="pt-3 border-t border-[rgba(241,239,234,0.08)] flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="isRequiredToggle" className="text-xs font-semibold text-[#F1EFEA] cursor-pointer">
              Required Field
            </Label>
            <p className="text-[10px] text-[#626660]">
              Mandatory before form submission
            </p>
          </div>
          <Checkbox
            id="isRequiredToggle"
            checked={isRequired}
            onCheckedChange={(checked) => handleIsRequiredChange(!!checked)}
          />
        </div>
      </div>

      {/* Footer Note */}
      <div className="p-3 border-t border-[rgba(241,239,234,0.07)] bg-[#0D0F10] text-[10px] font-mono flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[#9A9D96]">
          <span className={`size-1.5 rounded-full ${
            saveStatus === "saving"
              ? "bg-indigo-400 animate-pulse"
              : saveStatus === "error"
              ? "bg-rose-400"
              : saveStatus === "unsaved"
              ? "bg-amber-400"
              : "bg-emerald-400"
          }`} />
          <span>
            {saveStatus === "saving"
              ? "Saving changes…"
              : saveStatus === "error"
              ? "Error saving"
              : saveStatus === "unsaved"
              ? "Unsaved changes"
              : "Changes saved"}
          </span>
        </div>
        <span className="text-[#626660]">Auto-synced</span>
      </div>
    </aside>
  );
});

/* ==========================================
 * 3. Main Property Inspector Export (Memoized)
 * ========================================== */
export const PropertyInspector = memo(function PropertyInspector({
  selectedField,
  allFields = [],
  formTitle = "",
  formDescription = "",
  presentationMode = "classic",
  formTheme,
  saveStatus = "saved",
  onUpdateField,
  onDeleteField,
  onUpdateFormInfo,
}: PropertyInspectorProps) {
  if (!selectedField) {
    return (
      <FormSettingsInspector
        formTitle={formTitle}
        formDescription={formDescription}
        presentationMode={presentationMode}
        formTheme={formTheme}
        saveStatus={saveStatus}
        onUpdateFormInfo={onUpdateFormInfo}
      />
    );
  }

  return (
    <FieldPropertiesInspector
      key={selectedField.id}
      selectedField={selectedField}
      allFields={allFields}
      saveStatus={saveStatus}
      onUpdateField={onUpdateField}
      onDeleteField={onDeleteField}
    />
  );
});
