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
        isOver ? "bg-card/60 ring-1 ring-input" : ""
      }`}
    >
      <div className="w-full max-w-2xl space-y-4">
        {/* Form Title & Description Header Block */}
        <div
          onClick={() => onSelectField(null)}
          className={`group relative p-5 sm:p-6 md:p-8 rounded-xl border backdrop-blur-xl transition-all duration-200 cursor-pointer ${
            isHeaderSelected
              ? "border-input bg-secondary ring-1 ring-input shadow-md"
              : "border-border bg-secondary hover:border-input"
          }`}
        >
          {/* Header indicator when selected */}
          {isHeaderSelected && (
            <div className="mb-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-card text-[10px] font-medium text-foreground">
              <span className="size-1.5 rounded-full bg-studio-brand" />
              <span>Editing Form Settings</span>
            </div>
          )}

          {/* Form Title */}
          <h1
            className={`text-xl sm:text-2xl md:text-3xl font-bold tracking-tight transition-colors ${
              formTitle.trim() ? "text-foreground" : "text-muted-foreground font-normal italic"
            }`}
          >
            {formTitle.trim() || "Untitled Form"}
          </h1>

          {/* Form Description */}
          <p
            className={`mt-2 text-sm leading-relaxed transition-colors ${
              formDescription.trim() ? "text-muted-foreground" : "text-muted-foreground italic"
            }`}
          >
            {formDescription.trim() || "Add a short description..."}
          </p>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-muted-foreground font-mono animate-pulse">
            Loading canvas fields...
          </div>
        ) : fields.length === 0 ? (
          /* Empty State */
          <div
            className={`group relative flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed backdrop-blur-xl transition-all duration-300 ${
              isOver
                ? "border-input bg-card ring-1 ring-input scale-[1.01]"
                : "border-border bg-card/70 hover:border-input hover:bg-card"
            }`}
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-lg border border-border bg-muted text-studio-brand group-hover:scale-105 transition-all duration-300 shadow-inner">
              <MousePointerClick className="size-5" />
            </div>

            <h3 className="text-base font-bold text-foreground tracking-tight mb-1">
              Start Building Your Form
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed mb-4">
              Add fields from the palette, then click or tap a field card to edit its properties.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-secondary text-[11px] text-muted-foreground">
              <Layers className="size-3 text-muted-foreground" />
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
