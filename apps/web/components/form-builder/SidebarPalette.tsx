"use client";

import React, { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Search, Layers, PanelLeftClose, PanelLeft } from "lucide-react";
import {
  FIELD_CATALOG,
  CATEGORY_LABELS,
  CatalogFieldItem,
  CatalogCategory,
} from "./types";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

function DraggableCatalogCard({
  item,
  collapsed,
  onSelect,
}: {
  item: CatalogFieldItem;
  collapsed?: boolean;
  onSelect?: (item: CatalogFieldItem) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `catalog-${item.type}`,
    data: {
      isCatalogItem: true,
      catalogItem: item,
    },
  });

  const Icon = item.icon;

  if (collapsed) {
    return (
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        onClick={() => onSelect?.(item)}
        title={`${item.label}: ${item.description}`}
        className={`group relative flex size-9 items-center justify-center rounded-xl border border-border bg-secondary backdrop-blur-md cursor-pointer select-none transition-all duration-200 hover:border-input hover:bg-muted hover:text-foreground text-muted-foreground ${
          isDragging ? "opacity-40 scale-95 border-input" : ""
        }`}
      >
        <Icon className="size-4" />
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => onSelect?.(item)}
      className={`group relative flex items-center gap-3 p-3 rounded-xl border border-border bg-secondary backdrop-blur-md cursor-pointer select-none transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-input hover:bg-muted hover:shadow-sm ${
        isDragging ? "opacity-40 scale-95 border-input" : ""
      }`}
    >
      <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground group-hover:text-foreground group-hover:border-input transition-colors">
        <Icon className="size-4 shrink-0" />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-semibold text-foreground group-hover:text-foreground transition-colors truncate">
          {item.label}
        </span>
        <span className="text-[10px] text-muted-foreground truncate leading-tight">
          {item.description}
        </span>
      </div>
    </div>
  );
}

interface SidebarPaletteProps {
  isOpen?: boolean;
  onToggle?: () => void;
  onSelectCatalogItem?: (item: CatalogFieldItem) => void;
}

export function SidebarPalette({ isOpen = true, onToggle, onSelectCatalogItem }: SidebarPaletteProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCatalog = FIELD_CATALOG.filter(
    (item) =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories: CatalogCategory[] = ["basic", "inputs", "selection", "advanced"];

  if (!isOpen) {
    return (
      <aside className="w-14 shrink-0 flex flex-col items-center py-3 border-r border-border bg-card backdrop-blur-2xl h-full overflow-hidden transition-all duration-300">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          title="Expand Field Library"
          className="size-9 rounded-xl border border-border bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground mb-3"
        >
          <PanelLeft className="size-4" />
        </Button>

        <div className="flex-1 w-full overflow-y-auto flex flex-col items-center gap-2 px-2 scrollbar-none">
          {FIELD_CATALOG.map((item) => (
            <DraggableCatalogCard key={item.type} item={item} collapsed onSelect={onSelectCatalogItem} />
          ))}
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-72 shrink-0 flex flex-col border-r border-border bg-card backdrop-blur-2xl h-full overflow-hidden transition-all duration-300">
      {/* Header & Search */}
      <div className="p-4 border-b border-border flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary text-studio-brand">
              <Layers className="size-4" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-foreground">Field Library</h2>
          </div>

          {onToggle && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              title="Collapse Field Library"
              className="size-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <PanelLeftClose className="size-4" />
            </Button>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            aria-label="Search fields" placeholder="Search fields…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8 text-base md:text-xs bg-secondary border-border focus-visible:border-input text-foreground placeholder:text-muted-foreground rounded-lg"
          />
        </div>
      </div>

      {/* Field List / Catalog Categories */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-[#22272B]">
        {filteredCatalog.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No field types match &ldquo;{searchQuery}&rdquo;
          </div>
        ) : (
          categories.map((category) => {
            const items = filteredCatalog.filter((item) => item.category === category);
            if (items.length === 0) return null;

            return (
              <div key={category} className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-1">
                  <span>{CATEGORY_LABELS[category]}</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {items.map((item) => (
                    <DraggableCatalogCard key={item.type} item={item} onSelect={onSelectCatalogItem} />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Helper Footer */}
      <div className="p-3 border-t border-border bg-card text-[11px] text-muted-foreground flex items-center gap-2">
        <span className="hidden sm:inline">Tap or drag any field to add</span>
        <span className="sm:hidden">Tap any field to add to canvas</span>
      </div>
    </aside>
  );
}
