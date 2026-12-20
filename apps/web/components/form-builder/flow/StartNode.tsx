"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Play } from "lucide-react";

export const StartNode = memo(() => {
  return (
    <div className="group relative min-w-[200px] rounded-lg border border-border bg-secondary p-4 shadow-md backdrop-blur-xl transition-all hover:border-input">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
          <Play className="size-4 fill-emerald-400" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <span>Entry Point</span>
          </div>
          <h4 className="text-xs font-bold text-foreground">Start / Welcome Screen</h4>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!size-3.5 !border-2 !border-background !bg-emerald-400 transition-transform hover:scale-125"
      />
    </div>
  );
});

StartNode.displayName = "StartNode";
