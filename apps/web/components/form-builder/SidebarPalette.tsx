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
        className={`group relative flex size-9 items-center justify-center rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] backdrop-blur-md cursor-pointer select-none transition-all duration-200 hover:border-[rgba(241,239,234,0.25)] hover:bg-[#22272B] hover:text-[#F1EFEA] text-[#9A9D96] ${
          isDragging ? "opacity-40 scale-95 border-[rgba(241,239,234,0.3)]" : ""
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
      className={`group relative flex items-center gap-3 p-3 rounded-xl border border-[rgba(241,239,234,0.07)] border-t-[rgba(241,239,234,0.14)] bg-[#1A1E21] backdrop-blur-md cursor-pointer select-none transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[rgba(241,239,234,0.18)] hover:bg-[#22272B] hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)] ${
        isDragging ? "opacity-40 scale-95 border-[rgba(241,239,234,0.3)]" : ""
      }`}
    >
      <div className="flex size-8 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:text-[#F1EFEA] group-hover:border-[rgba(241,239,234,0.2)] transition-colors">
        <Icon className="size-4 shrink-0" />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-semibold text-[#F1EFEA] group-hover:text-white transition-colors truncate">
          {item.label}
        </span>
        <span className="text-[10px] text-[#626660] truncate leading-tight">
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
      <aside className="w-14 shrink-0 flex flex-col items-center py-3 border-r border-[rgba(241,239,234,0.07)] bg-[#131618] backdrop-blur-2xl h-full overflow-hidden transition-all duration-300">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          title="Expand Field Library"
          className="size-9 rounded-xl border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] text-[#9A9D96] hover:bg-[#22272B] hover:text-[#F1EFEA] mb-3"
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
    <aside className="w-72 shrink-0 flex flex-col border-r border-[rgba(241,239,234,0.07)] bg-[#131618] backdrop-blur-2xl h-full overflow-hidden transition-all duration-300">
      {/* Header & Search */}
      <div className="p-4 border-b border-[rgba(241,239,234,0.07)] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.1)] bg-[#1A1E21] text-[#D83A1E]">
              <Layers className="size-4" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-[#F1EFEA]">Field Library</h2>
          </div>

          {onToggle && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              title="Collapse Field Library"
              className="size-7 rounded-lg text-[#9A9D96] hover:text-[#F1EFEA] hover:bg-[#22272B]"
            >
              <PanelLeftClose className="size-4" />
            </Button>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-[#626660] pointer-events-none" />
          <Input
            type="text"
            placeholder="Search fields..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8 text-base md:text-xs bg-[#1A1E21] border-[rgba(241,239,234,0.08)] focus-visible:border-[rgba(241,239,234,0.3)] text-[#F1EFEA] placeholder:text-[#626660] rounded-lg"
          />
        </div>
      </div>

      {/* Field List / Catalog Categories */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-[#22272B]">
        {filteredCatalog.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#626660]">
            No field types match &ldquo;{searchQuery}&rdquo;
          </div>
        ) : (
          categories.map((category) => {
            const items = filteredCatalog.filter((item) => item.category === category);
            if (items.length === 0) return null;

            return (
              <div key={category} className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9A9D96] uppercase tracking-wider px-1">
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
      <div className="p-3 border-t border-[rgba(241,239,234,0.07)] bg-[#131618] text-[11px] text-[#9A9D96] flex items-center gap-2">
        <span className="hidden sm:inline">Tap or drag any field to add</span>
        <span className="sm:hidden">Tap any field to add to canvas</span>
      </div>
    </aside>
  );
}
