"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { CheckCircle2, Send } from "lucide-react";

export const SubmitNode = memo(() => {
  return (
    <div className="group relative min-w-[200px] rounded-2xl border border-[rgba(241,239,234,0.12)] border-t-[rgba(241,239,234,0.2)] bg-[#1A1E21] p-4 shadow-2xl backdrop-blur-xl transition-all hover:border-[rgba(241,239,234,0.25)]">
      <Handle
        type="target"
        position={Position.Left}
        className="!size-3.5 !border-2 !border-[#0D0F10] !bg-[#D83A1E] transition-transform hover:scale-125"
      />

      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl border border-[rgba(241,239,234,0.1)] bg-[#22272B] text-[#D83A1E]">
          <Send className="size-4" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#D83A1E]">
            <CheckCircle2 className="size-3" />
            <span>End of Flow</span>
          </div>
          <h4 className="text-xs font-bold text-[#F1EFEA]">Submit Response</h4>
        </div>
      </div>
    </div>
  );
});

SubmitNode.displayName = "SubmitNode";
