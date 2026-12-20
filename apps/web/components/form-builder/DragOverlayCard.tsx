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
      <div className="flex items-center gap-3 p-3.5 rounded-xl border border-input bg-secondary/95 backdrop-blur-2xl shadow-md text-foreground w-64 select-none cursor-grabbing ring-1 ring-input">
        <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-studio-brand">
          <Icon className="size-4" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-bold truncate text-foreground">{catalogItem.label}</span>
          <span className="text-[10px] text-muted-foreground truncate">Drop to add to form</span>
        </div>
      </div>
    );
  }

  if (canvasField) {
    return (
      <div className="flex items-center justify-between gap-3 p-4 rounded-lg border border-input bg-secondary/95 backdrop-blur-2xl shadow-md text-foreground w-full max-w-xl select-none cursor-grabbing ring-1 ring-input">
        <div className="flex items-center gap-2">
          <GripVertical className="size-4 text-muted-foreground" />
          <span className="font-bold text-sm text-foreground">{canvasField.label}</span>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono bg-muted border-border text-muted-foreground">
          {canvasField.type}
        </Badge>
      </div>
    );
  }

  return null;
}
