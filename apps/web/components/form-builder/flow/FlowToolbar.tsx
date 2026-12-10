"use client";

import { useState } from "react";
import {
  Plus,
  ZoomIn,
  ZoomOut,
  Maximize2,
  LayoutGrid,
  Search,
  Trash2,
  MoreVertical,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { FIELD_CATALOG, type FieldType } from "../types";

interface FlowToolbarProps {
  onAddQuestion: (type: FieldType) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onAutoLayout: () => void;
  onSearchChange: (query: string) => void;
  onDeleteSelected: () => void;
  hasSelection: boolean;
}

export function FlowToolbar({
  onAddQuestion,
  onZoomIn,
  onZoomOut,
  onFitView,
  onAutoLayout,
  onSearchChange,
  onDeleteSelected,
  hasSelection,
}: FlowToolbarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    onSearchChange(q);
  };

  return (
    <>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 hidden lg:flex items-center gap-2 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618]/90 p-2 shadow-2xl backdrop-blur-2xl">
        {/* Add Question Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              className="h-9 gap-1.5 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs hover:bg-[#FFFFFF] shadow-xs cursor-pointer"
            >
              <Plus className="size-4 text-[#0D0F10]" />
              <span>Add Question</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-56 rounded-xl border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-[#F1EFEA] backdrop-blur-2xl max-h-80 overflow-y-auto"
          >
            {FIELD_CATALOG.map((item) => {
              const Icon = item.icon;
              return (
                <DropdownMenuItem
                  key={item.type}
                  onClick={() => onAddQuestion(item.type)}
                  className="cursor-pointer gap-2.5 rounded-lg py-2 hover:bg-[#22272B] text-xs text-[#F1EFEA]"
                >
                  <div className="flex size-6 items-center justify-center rounded-md border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96]">
                    <Icon className="size-3.5" />
                  </div>
                  <span>{item.label}</span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-5 w-px bg-[rgba(241,239,234,0.1)]" />

        {/* Search Nodes */}
        <div className="relative w-40 sm:w-48">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#626660]" />
          <Input
            type="text"
            placeholder="Search nodes..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-9 rounded-xl border-[rgba(241,239,234,0.08)] bg-[#1A1E21] pl-8 text-xs text-[#F1EFEA] placeholder:text-[#626660] focus-visible:ring-1 focus-visible:ring-[rgba(241,239,234,0.2)]"
          />
        </div>

        <div className="h-5 w-px bg-[rgba(241,239,234,0.1)]" />

        {/* Canvas Actions */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onAutoLayout}
          title="Auto Arrange Layout"
          className="size-9 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] hover:bg-[#22272B] hover:text-[#F1EFEA]"
        >
          <LayoutGrid className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onFitView}
          title="Fit View"
          className="size-9 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] hover:bg-[#22272B] hover:text-[#F1EFEA]"
        >
          <Maximize2 className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onZoomIn}
          title="Zoom In"
          className="size-9 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] hover:bg-[#22272B] hover:text-[#F1EFEA]"
        >
          <ZoomIn className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onZoomOut}
          title="Zoom Out"
          className="size-9 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] hover:bg-[#22272B] hover:text-[#F1EFEA]"
        >
          <ZoomOut className="size-4" />
        </Button>

        {hasSelection && (
          <>
            <div className="h-5 w-px bg-[rgba(241,239,234,0.1)]" />
            <Button
              variant="ghost"
              size="icon"
              onClick={onDeleteSelected}
              title="Delete Selected"
              className="size-9 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300"
            >
              <Trash2 className="size-4" />
            </Button>
          </>
        )}
      </div>
      <div className="absolute top-3 inset-x-3 z-20 flex lg:hidden items-center justify-between gap-2 rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618]/90 p-2 shadow-2xl backdrop-blur-2xl">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="h-11 px-3 rounded-xl bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs">
              <Plus className="size-4" /> Add
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64 rounded-xl border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-[#F1EFEA] p-2">
            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#626660]" />
              <Input value={searchQuery} onChange={(e) => handleSearch(e.target.value)} placeholder="Find a node..." className="h-11 pl-8 text-base bg-[#131618] border-[rgba(241,239,234,0.08)] text-[#F1EFEA]" />
            </div>
            <div className="max-h-60 overflow-y-auto">
              {FIELD_CATALOG.map((item) => {
                const Icon = item.icon;
                return <DropdownMenuItem key={item.type} onClick={() => onAddQuestion(item.type)} className="min-h-11 gap-2 rounded-lg text-sm text-[#F1EFEA] hover:bg-[#22272B]"><Icon className="size-4 text-[#9A9D96]" />{item.label}</DropdownMenuItem>;
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onFitView} className="size-11 rounded-xl text-[#9A9D96] hover:text-[#F1EFEA]" title="Fit graph"><Maximize2 className="size-4" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-11 rounded-xl text-[#9A9D96] hover:text-[#F1EFEA]" aria-label="Flow options"><MoreVertical className="size-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-[#F1EFEA] p-1">
              <div className="px-2 py-1 text-[11px] text-[#626660]">Canvas controls</div>
              <DropdownMenuItem onClick={onAutoLayout} className="min-h-11 gap-2 hover:bg-[#22272B]"><LayoutGrid className="size-4 text-[#9A9D96]" />Auto arrange</DropdownMenuItem>
              <DropdownMenuItem onClick={onZoomIn} className="min-h-11 gap-2 hover:bg-[#22272B]"><ZoomIn className="size-4 text-[#9A9D96]" />Zoom in</DropdownMenuItem>
              <DropdownMenuItem onClick={onZoomOut} className="min-h-11 gap-2 hover:bg-[#22272B]"><ZoomOut className="size-4 text-[#9A9D96]" />Zoom out</DropdownMenuItem>
              {hasSelection && <DropdownMenuItem onClick={onDeleteSelected} className="min-h-11 gap-2 text-rose-400 hover:bg-rose-500/15 focus:text-rose-300"><Trash2 className="size-4" />Delete selected</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
}
