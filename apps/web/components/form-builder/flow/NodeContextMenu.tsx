"use client";

import { useEffect } from "react";
import { Copy, Trash2, Edit3 } from "lucide-react";

interface NodeContextMenuProps {
  x: number;
  y: number;
  nodeId: string;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function NodeContextMenu({
  x,
  y,
  nodeId,
  onEdit,
  onDuplicate,
  onDelete,
  onClose,
}: NodeContextMenuProps) {
  useEffect(() => {
    const handleClickOutside = () => onClose();
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, [onClose]);

  return (
    <div
      style={{ top: y, left: x }}
      className="fixed z-50 min-w-[160px] rounded-xl border border-border bg-secondary p-1.5 shadow-md backdrop-blur-2xl animate-in fade-in zoom-in-95"
    >
      <button
        onClick={() => {
          onEdit(nodeId);
          onClose();
        }}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer"
      >
        <Edit3 className="size-3.5 text-muted-foreground" />
        <span>Edit Properties</span>
      </button>

      <button
        onClick={() => {
          onDuplicate(nodeId);
          onClose();
        }}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer"
      >
        <Copy className="size-3.5 text-muted-foreground" />
        <span>Duplicate Node</span>
      </button>

      <div className="my-1 h-px bg-border" />

      <button
        onClick={() => {
          onDelete(nodeId);
          onClose();
        }}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-studio-brand hover:bg-studio-brand/10 cursor-pointer"
      >
        <Trash2 className="size-3.5" />
        <span>Delete Node</span>
      </button>
    </div>
  );
}
