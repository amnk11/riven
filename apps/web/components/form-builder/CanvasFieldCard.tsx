"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Copy, Trash2, Star, ChevronDown, ChevronUp } from "lucide-react";
import { FieldRowData, FIELD_CATALOG } from "./types";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

interface CanvasFieldCardProps {
  field: FieldRowData;
  isSelected: boolean;
  onSelect: (fieldId: string) => void;
  onDuplicate: (field: FieldRowData) => void;
  onDelete: (fieldId: string) => void;
  onMoveField?: (fieldId: string, direction: "up" | "down") => void;
  isFirst?: boolean;
  isLast?: boolean;
  reorderMode?: boolean;
}

export const CanvasFieldCard = React.memo(function CanvasFieldCard({
  field,
  isSelected,
  onSelect,
  onDuplicate,
  onDelete,
  onMoveField,
  isFirst = false,
  isLast = false,
  reorderMode = false,
}: CanvasFieldCardProps) {
  const [isDesktop, setIsDesktop] = React.useState(true);

  React.useEffect(() => {
    const checkIsDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkIsDesktop();
    window.addEventListener("resize", checkIsDesktop);
    return () => window.removeEventListener("resize", checkIsDesktop);
  }, []);

  const isDragEnabled = reorderMode || isDesktop;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: field.id,
    data: {
      isCanvasField: true,
      field,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const catalogEntry = FIELD_CATALOG.find((item) => item.type === field.type);
  const Icon = catalogEntry?.icon;

  return (
    <div
      ref={setNodeRef}
      data-slot="canvas-field-card"
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(field.id);
      }}
      className={`group relative rounded-2xl border p-3.5 sm:p-4.5 backdrop-blur-xl transition-all duration-200 cursor-pointer ${
        isDragging
          ? "opacity-30 border-[rgba(241,239,234,0.2)] bg-[#1A1E21] scale-[0.98] shadow-none"
          : isSelected
          ? "border-[rgba(241,239,234,0.35)] bg-[#1A1E21] ring-1 ring-white/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.95)]"
          : "border-[rgba(241,239,234,0.07)] border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] hover:border-[rgba(241,239,234,0.18)] hover:shadow-[0_15px_35px_-10px_rgba(0,0,0,0.8)]"
      }`}
    >
      {/* Top Header Row / Meta Row */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* Drag Handle */}
          <button
            type="button"
            {...(isDragEnabled ? attributes : {})}
            {...(isDragEnabled ? listeners : {})}
            onClick={(e) => e.stopPropagation()}
            className={`size-8 sm:size-8 lg:size-auto lg:p-1 flex items-center justify-center rounded-md text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[rgba(241,239,234,0.05)] transition-colors ${
              isDragEnabled ? "cursor-grab active:cursor-grabbing text-[#F1EFEA] bg-[#22272B] touch-none" : "cursor-default"
            }`}
            title={isDragEnabled ? "Drag to reorder" : "Enable Reorder mode to drag"}
            aria-label={isDragEnabled ? "Drag to reorder" : "Drag handle"}
          >
            <GripVertical className="size-4 shrink-0" />
          </button>

          {Icon && <Icon className="size-4 text-[#D83A1E] shrink-0" />}

          {/* Desktop Title / Label */}
          <div className="hidden lg:flex items-center gap-1.5 min-w-0">
            <span className="font-semibold text-sm text-[#F1EFEA] truncate">
              {field.label}
            </span>
            {field.isRequired && (
              <span className="text-[#D83A1E] font-medium text-xs">*</span>
            )}
          </div>

          {/* Mobile Badge & Required */}
          <div className="flex lg:hidden items-center gap-1.5 min-w-0">
            <Badge
              variant="outline"
              className="text-xs uppercase font-mono tracking-wider bg-[#22272B] border-[rgba(241,239,234,0.08)] text-[#9A9D96] py-0.5 px-2 truncate max-w-[140px]"
            >
              {catalogEntry?.label || field.type}
            </Badge>
            {field.isRequired && (
              <span className="text-[#D83A1E] font-medium text-xs shrink-0">*</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Desktop Badge */}
          <Badge
            variant="outline"
            className="hidden lg:inline-flex text-xs uppercase font-mono tracking-wider bg-[#22272B] border-[rgba(241,239,234,0.08)] text-[#9A9D96]"
          >
            {catalogEntry?.label || field.type}
          </Badge>

          {/* Action Buttons */}
          <div
            className={`flex items-center gap-1 sm:gap-1.5 transition-opacity duration-200 ${
              isSelected ? "opacity-100" : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
            }`}
          >
            {reorderMode && onMoveField && !isFirst && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 sm:size-7 rounded-lg text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[rgba(241,239,234,0.1)] lg:hidden"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveField(field.id, "up");
                }}
                title="Move Up"
                aria-label="Move Up"
              >
                <ChevronUp className="size-4 sm:size-3.5" />
              </Button>
            )}

            {reorderMode && onMoveField && !isLast && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 sm:size-7 rounded-lg text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[rgba(241,239,234,0.1)] lg:hidden"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveField(field.id, "down");
                }}
                title="Move Down"
                aria-label="Move Down"
              >
                <ChevronDown className="size-4 sm:size-3.5" />
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 sm:size-7 rounded-lg text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[rgba(241,239,234,0.1)]"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(field.id);
              }}
              title="Edit properties"
              aria-label="Edit properties"
            >
              <Pencil className="size-4 sm:size-3.5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 sm:size-7 rounded-lg text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[rgba(241,239,234,0.1)]"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate(field);
              }}
              title="Duplicate field"
              aria-label="Duplicate field"
            >
              <Copy className="size-4 sm:size-3.5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 sm:size-7 rounded-lg text-[#9A9D96] hover:text-rose-400 hover:bg-rose-500/10"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(field.id);
              }}
              title="Delete field"
              aria-label="Delete field"
            >
              <Trash2 className="size-4 sm:size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Field Label / Question */}
      <div className="lg:hidden mt-2 mb-1.5 ml-0.5">
        <span className="font-semibold text-sm text-[#F1EFEA] break-words leading-snug">
          {field.label}
        </span>
      </div>

      {/* Description */}
      {field.description && (
        <p className="text-xs text-[#9A9D96] mb-3 ml-0.5 lg:ml-7 leading-relaxed">
          {field.description}
        </p>
      )}

      {/* Field Control Preview */}
      <div className="ml-0.5 lg:ml-7 pointer-events-none opacity-80">
        {field.type === "LONG_TEXT" ? (
          <div className="w-full h-18 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] px-3 py-2 text-xs text-[#626660] font-mono">
            {field.placeholder || "Long text answer..."}
          </div>
        ) : field.type === "SINGLE_SELECT" ? (
          <div className="w-full h-9 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] px-3 flex items-center justify-between text-xs text-[#626660]">
            <span>{field.placeholder || "Select option..."}</span>
            <ChevronDown className="size-3.5 text-[#626660]" />
          </div>
        ) : field.type === "MULTI_SELECT" ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {(field.options || ["Option A", "Option B"]).map((opt, i) => (
              <div
                key={i}
                className="px-2.5 py-1 rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-xs text-[#9A9D96]"
              >
                {opt}
              </div>
            ))}
          </div>
        ) : field.type === "CHECKBOX" ? (
          <div className="flex items-center gap-2 pt-1">
            <div className="size-4 rounded border border-[rgba(241,239,234,0.15)] bg-[#22272B]" />
            <span className="text-xs text-[#9A9D96]">Checkbox toggle option</span>
          </div>
        ) : field.type === "YES_NO" ? (
          <div className="flex items-center gap-4 pt-1">
            <div className="flex items-center gap-1.5 text-xs text-[#9A9D96]">
              <div className="size-3.5 rounded-full border border-[rgba(241,239,234,0.15)] bg-[#22272B]" />
              <span>Yes</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#9A9D96]">
              <div className="size-3.5 rounded-full border border-[rgba(241,239,234,0.15)] bg-[#22272B]" />
              <span>No</span>
            </div>
          </div>
        ) : field.type === "RATING" ? (
          <div className="flex items-center gap-1 pt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className="size-4 text-[#E5A93C] fill-[#E5A93C]/20" />
            ))}
          </div>
        ) : (
          <div className="w-full h-9 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] px-3 flex items-center text-xs text-[#626660]">
            {field.placeholder || `Enter ${field.label.toLowerCase()}...`}
          </div>
        )}
      </div>
    </div>
  );
});
