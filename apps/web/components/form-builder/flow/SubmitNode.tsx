"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { CheckCircle2, Send } from "lucide-react";

export const SubmitNode = memo(() => {
  return (
    <div className="group relative min-w-[200px] rounded-lg border border-border bg-secondary p-4 shadow-md backdrop-blur-xl transition-all hover:border-input">
      <Handle
        type="target"
        position={Position.Left}
        className="!size-3.5 !border-2 !border-background !bg-studio-brand transition-transform hover:scale-125"
      />

      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-muted text-studio-brand">
          <Send className="size-4" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-studio-brand">
            <CheckCircle2 className="size-3" />
            <span>End of Flow</span>
          </div>
          <h4 className="text-xs font-bold text-foreground">Submit Response</h4>
        </div>
      </div>
    </div>
  );
});

SubmitNode.displayName = "SubmitNode";
