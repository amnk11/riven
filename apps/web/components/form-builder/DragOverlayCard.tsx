"use client";

import React from "react";
import { CatalogFieldItem, FieldRowData } from "./types";
import { GripVertical } from "lucide-react";
import { Badge } from "~/components/ui/badge";

interface DragOverlayCardProps {
  catalogItem?: CatalogFieldItem | null;
  canvasField?: FieldRowData | null;
}

export function DragOverlayCard({ catalogItem, canvasField }: DragOverlayCardProps) {
  if (catalogItem) {
    const Icon = catalogItem.icon;
    return (
      <div className="flex items-center gap-3 p-3.5 rounded-xl border border-[rgba(241,239,234,0.25)] bg-[#1A1E21]/95 backdrop-blur-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] text-[#F1EFEA] w-64 select-none cursor-grabbing ring-1 ring-[rgba(241,239,234,0.2)]">
        <div className="flex size-8 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.1)] bg-[#22272B] text-[#D83A1E]">
          <Icon className="size-4" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-bold truncate text-[#F1EFEA]">{catalogItem.label}</span>
          <span className="text-[10px] text-[#9A9D96] truncate">Drop to add to form</span>
        </div>
      </div>
    );
  }

  if (canvasField) {
    return (
      <div className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-[rgba(241,239,234,0.35)] bg-[#1A1E21]/95 backdrop-blur-2xl shadow-[0_25px_60px_-12px_rgba(0,0,0,0.9)] text-[#F1EFEA] w-full max-w-xl select-none cursor-grabbing ring-1 ring-[rgba(241,239,234,0.2)]">
        <div className="flex items-center gap-2">
          <GripVertical className="size-4 text-[#9A9D96]" />
          <span className="font-bold text-sm text-[#F1EFEA]">{canvasField.label}</span>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono bg-[#22272B] border-[rgba(241,239,234,0.12)] text-[#9A9D96]">
          {canvasField.type}
        </Badge>
      </div>
    );
  }

  return null;
}
