"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { MousePointerClick, Layers } from "lucide-react";
import { FieldRowData } from "./types";
import { CanvasFieldCard } from "./CanvasFieldCard";

interface FormCanvasProps {
  formTitle?: string;
  formDescription?: string;
  fields: FieldRowData[];
  selectedFieldId: string | null;
  onSelectField: (fieldId: string | null) => void;
  onDuplicateField: (field: FieldRowData) => void;
  onDeleteField: (fieldId: string) => void;
  onMoveField?: (fieldId: string, direction: "up" | "down") => void;
  reorderMode?: boolean;
  isLoading?: boolean;
}

export const FormCanvas = React.memo(function FormCanvas({
  formTitle = "",
  formDescription = "",
  fields,
  selectedFieldId,
  onSelectField,
  onDuplicateField,
  onDeleteField,
  onMoveField,
  reorderMode = false,
  isLoading,
}: FormCanvasProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-droppable",
  });

  const fieldIds = fields.map((f) => f.id);
  const isHeaderSelected = selectedFieldId === null;

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col items-center min-h-full transition-all duration-200 ${
        isOver ? "bg-[#131618]/60 ring-1 ring-[rgba(241,239,234,0.15)]" : ""
      }`}
    >
      <div className="w-full max-w-2xl space-y-4">
        {/* Form Title & Description Header Block */}
        <div
          onClick={() => onSelectField(null)}
          className={`group relative p-5 sm:p-6 md:p-8 rounded-3xl border backdrop-blur-xl transition-all duration-200 cursor-pointer ${
            isHeaderSelected
              ? "border-[rgba(241,239,234,0.35)] border-t-[rgba(241,239,234,0.45)] bg-[#1A1E21] ring-1 ring-[rgba(241,239,234,0.2)] shadow-2xl"
              : "border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] hover:border-[rgba(241,239,234,0.18)]"
          }`}
        >
          {/* Header indicator when selected */}
          {isHeaderSelected && (
            <div className="mb-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#131618] text-[10px] font-medium text-[#F1EFEA]">
              <span className="size-1.5 rounded-full bg-[#D83A1E]" />
              <span>Editing Form Settings</span>
            </div>
          )}

          {/* Form Title */}
          <h1
            className={`text-xl sm:text-2xl md:text-3xl font-bold tracking-tight transition-colors ${
              formTitle.trim() ? "text-[#F1EFEA]" : "text-[#626660] font-normal italic"
            }`}
          >
            {formTitle.trim() || "Untitled Form"}
          </h1>

          {/* Form Description */}
          <p
            className={`mt-2 text-sm leading-relaxed transition-colors ${
              formDescription.trim() ? "text-[#9A9D96]" : "text-[#626660] italic"
            }`}
          >
            {formDescription.trim() || "Add a short description..."}
          </p>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-[#626660] font-mono animate-pulse">
            Loading canvas fields...
          </div>
        ) : fields.length === 0 ? (
          /* Empty State */
          <div
            className={`group relative flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-dashed backdrop-blur-xl transition-all duration-300 ${
              isOver
                ? "border-[rgba(241,239,234,0.3)] bg-[#131618] ring-1 ring-[rgba(241,239,234,0.2)] scale-[1.01]"
                : "border-[rgba(241,239,234,0.1)] bg-[#131618]/70 hover:border-[rgba(241,239,234,0.2)] hover:bg-[#131618]"
            }`}
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#D83A1E] group-hover:scale-105 transition-all duration-300 shadow-inner">
              <MousePointerClick className="size-5" />
            </div>

            <h3 className="text-base font-bold text-[#F1EFEA] tracking-tight mb-1">
              Start Building Your Form
            </h3>
            <p className="text-xs text-[#9A9D96] max-w-sm leading-relaxed mb-4">
              Add fields from the palette, then click or tap a field card to edit its properties.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[11px] text-[#9A9D96]">
              <Layers className="size-3 text-[#9A9D96]" />
              <span>Supports visual reordering &amp; live properties</span>
            </div>
          </div>
        ) : (
          /* Sortable Field List */
          <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
            <div className="space-y-3.5 pb-20">
              {fields.map((field, index) => (
                <CanvasFieldCard
                  key={field.id}
                  field={field}
                  isSelected={selectedFieldId === field.id}
                  onSelect={onSelectField}
                  onDuplicate={onDuplicateField}
                  onDelete={onDeleteField}
                  onMoveField={onMoveField}
                  isFirst={index === 0}
                  isLast={index === fields.length - 1}
                  reorderMode={reorderMode}
                />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </div>
  );
});
