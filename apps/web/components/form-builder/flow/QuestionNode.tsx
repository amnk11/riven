"use client";

import { memo } from "react";
import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import {
  Type,
  AlignLeft,
  Mail,
  Hash,
  Phone,
  Link2,
  ListFilter,
  CheckSquare,
  Star,
  Calendar,
  Clock,
  UploadCloud,
  ToggleLeft,
  KeyRound,
  GitBranch,
  Eye,
} from "lucide-react";
import { Badge } from "~/components/ui/badge";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  SHORT_TEXT: Type,
  LONG_TEXT: AlignLeft,
  EMAIL: Mail,
  NUMBER: Hash,
  PHONE: Phone,
  URL: Link2,
  SINGLE_SELECT: ListFilter,
  MULTI_SELECT: CheckSquare,
  CHECKBOX: CheckSquare,
  RATING: Star,
  DATE: Calendar,
  TIME: Clock,
  FILE_UPLOAD: UploadCloud,
  YES_NO: ToggleLeft,
  PASSWORD: KeyRound,
  TEXT: Type,
};

export type QuestionNodeData = {
  id: string;
  label: string;
  type: string;
  isRequired?: boolean;
  logicRulesCount?: number;
  visibilityRulesCount?: number;
  [key: string]: unknown;
};

export type QuestionNodeType = Node<QuestionNodeData, "question">;

export const QuestionNode = memo(({ data, selected }: NodeProps<QuestionNodeType>) => {
  const IconComponent = ICON_MAP[data.type] || Type;
  const hasBranching = (data.logicRulesCount ?? 0) > 0;
  const hasVisibility = (data.visibilityRulesCount ?? 0) > 0;

  return (
    <div
      className={`group relative min-w-[240px] max-w-[300px] rounded-2xl border bg-[#1A1E21] p-4 shadow-2xl backdrop-blur-xl transition-all duration-200 ${
        selected
          ? "border-[rgba(241,239,234,0.35)] ring-2 ring-white/10"
          : "border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] hover:border-[rgba(241,239,234,0.2)] hover:bg-[#22272B]"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!size-3.5 !border-2 !border-[#0D0F10] !bg-[#9A9D96] transition-transform group-hover:scale-125 group-hover:!bg-[#D83A1E]"
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#D83A1E]">
              <IconComponent className="size-3.5" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A9D96] font-mono">
              {data.type.replace("_", " ")}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {hasVisibility && (
              <Badge className="border-blue-500/30 bg-blue-500/10 text-blue-300 text-[10px] px-1.5 py-0">
                <Eye className="size-3 mr-1 text-blue-400" />
                <span>{data.visibilityRulesCount} Rule</span>
              </Badge>
            )}
            {hasBranching && (
              <Badge className="border-[rgba(241,239,234,0.1)] bg-[#22272B] text-[#F1EFEA] text-[10px] px-1.5 py-0">
                <GitBranch className="size-3 mr-1 text-[#D83A1E]" />
                <span>{data.logicRulesCount} Branch</span>
              </Badge>
            )}
            {data.isRequired && (
              <span className="text-xs font-bold text-[#D83A1E]" title="Required field">
                *
              </span>
            )}
          </div>
        </div>

        <div className="text-xs font-semibold text-[#F1EFEA] line-clamp-2">
          {data.label || "Untitled Question"}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!size-3.5 !border-2 !border-[#0D0F10] !bg-[#9A9D96] transition-transform group-hover:scale-125 group-hover:!bg-[#D83A1E]"
      />
    </div>
  );
});

QuestionNode.displayName = "QuestionNode";
