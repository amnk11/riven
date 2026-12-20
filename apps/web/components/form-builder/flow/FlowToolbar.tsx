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
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 hidden lg:flex items-center gap-2 rounded-lg border border-border bg-card/90 p-2 shadow-md backdrop-blur-2xl">
        {/* Add Question Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              className="h-9 gap-1.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 shadow-xs cursor-pointer"
            >
              <Plus className="size-4 text-primary-foreground" />
              <span>Add Question</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-56 rounded-xl border-border bg-secondary text-foreground backdrop-blur-2xl max-h-80 overflow-y-auto"
          >
            {FIELD_CATALOG.map((item) => {
              const Icon = item.icon;
              return (
                <DropdownMenuItem
                  key={item.type}
                  onClick={() => onAddQuestion(item.type)}
                  className="cursor-pointer gap-2.5 rounded-lg py-2 hover:bg-muted text-xs text-foreground"
                >
                  <div className="flex size-6 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                    <Icon className="size-3.5" />
                  </div>
                  <span>{item.label}</span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-5 w-px bg-border" />

        {/* Search Nodes */}
        <div className="relative w-40 sm:w-48">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Search nodes" placeholder="Search nodes…"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-9 rounded-xl border-border bg-secondary pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-input"
          />
        </div>

        <div className="h-5 w-px bg-border" />

        {/* Canvas Actions */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onAutoLayout}
          title="Auto Arrange Layout"
          className="size-9 rounded-xl border border-border bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <LayoutGrid className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onFitView}
          title="Fit View"
          className="size-9 rounded-xl border border-border bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Maximize2 className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onZoomIn}
          title="Zoom In"
          className="size-9 rounded-xl border border-border bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ZoomIn className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onZoomOut}
          title="Zoom Out"
          className="size-9 rounded-xl border border-border bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ZoomOut className="size-4" />
        </Button>

        {hasSelection && (
          <>
            <div className="h-5 w-px bg-border" />
            <Button
              variant="ghost"
              size="icon"
              onClick={onDeleteSelected}
              title="Delete Selected"
              className="size-9 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400 hover:bg-rose-500/20 hover:text-rose-300"
            >
              <Trash2 className="size-4" />
            </Button>
          </>
        )}
      </div>
      <div className="absolute top-3 inset-x-3 z-20 flex lg:hidden items-center justify-between gap-2 rounded-lg border border-border bg-card/90 p-2 shadow-md backdrop-blur-2xl">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="h-11 px-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs">
              <Plus className="size-4" /> Add
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64 rounded-xl border-border bg-secondary text-foreground p-2">
            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input value={searchQuery} onChange={(e) => handleSearch(e.target.value)} placeholder="Find a node..." className="h-11 pl-8 text-base bg-card border-border text-foreground" />
            </div>
            <div className="max-h-60 overflow-y-auto">
              {FIELD_CATALOG.map((item) => {
                const Icon = item.icon;
                return <DropdownMenuItem key={item.type} onClick={() => onAddQuestion(item.type)} className="min-h-11 gap-2 rounded-lg text-sm text-foreground hover:bg-muted"><Icon className="size-4 text-muted-foreground" />{item.label}</DropdownMenuItem>;
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onFitView} className="size-11 rounded-xl text-muted-foreground hover:text-foreground" title="Fit graph"><Maximize2 className="size-4" /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-11 rounded-xl text-muted-foreground hover:text-foreground" aria-label="Flow options"><MoreVertical className="size-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl border-border bg-secondary text-foreground p-1">
              <div className="px-2 py-1 text-[11px] text-muted-foreground">Canvas controls</div>
              <DropdownMenuItem onClick={onAutoLayout} className="min-h-11 gap-2 hover:bg-muted"><LayoutGrid className="size-4 text-muted-foreground" />Auto arrange</DropdownMenuItem>
              <DropdownMenuItem onClick={onZoomIn} className="min-h-11 gap-2 hover:bg-muted"><ZoomIn className="size-4 text-muted-foreground" />Zoom in</DropdownMenuItem>
              <DropdownMenuItem onClick={onZoomOut} className="min-h-11 gap-2 hover:bg-muted"><ZoomOut className="size-4 text-muted-foreground" />Zoom out</DropdownMenuItem>
              {hasSelection && <DropdownMenuItem onClick={onDeleteSelected} className="min-h-11 gap-2 text-rose-700 dark:text-rose-400 hover:bg-rose-500/15 focus:text-rose-300"><Trash2 className="size-4" />Delete selected</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
}
