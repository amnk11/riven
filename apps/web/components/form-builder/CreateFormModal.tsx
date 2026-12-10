import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, LayoutTemplate, PenLine, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "~/components/ui/dialog";
import { useCreateForm } from "~/hooks/api/form";
import posthog from "posthog-js";
import { toast } from "sonner";

interface CreateFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectAI?: () => void;
}

export function CreateFormModal({ open, onOpenChange, onSelectAI }: CreateFormModalProps) {
  const router = useRouter();
  const { createFormAsync } = useCreateForm();
  const [isCreatingBlank, setIsCreatingBlank] = useState(false);

  const handleCreateBlank = async () => {
    try {
      setIsCreatingBlank(true);
      const created = await createFormAsync({
        title: "Untitled Form",
        description: "Created from workspace",
      });
      posthog.capture("form_created", { creation_method: "blank" });
      toast.success("Form created successfully!");
      onOpenChange(false);
      if (created?.id) {
        router.push(`/dashboard/forms/${created.id}`);
      }
    } catch (err: unknown) {
      console.error("Failed to create blank form:", err);
      const message = err instanceof Error ? err.message : "Failed to create blank form. Please try again.";
      toast.error(message);
    } finally {
      setIsCreatingBlank(false);
    }
  };

  const handleUseTemplate = () => {
    onOpenChange(false);
    router.push("/dashboard/templates");
  };

  const handleOpenAIModal = () => {
    onOpenChange(false);
    if (onSelectAI) {
      onSelectAI();
    } else {
      router.push("/dashboard/forms?view=ai");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1A1E21] border-[rgba(241,239,234,0.12)] border-t-[rgba(241,239,234,0.2)] text-[#F1EFEA] backdrop-blur-2xl rounded-2xl max-w-md p-6 shadow-2xl">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="text-xl font-bold tracking-tight text-[#F1EFEA]">
            Create New Form
          </DialogTitle>
          <DialogDescription className="text-xs text-[#9A9D96]">
            Choose how you want to start building.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-3">
          {/* Option 0: Generate with AI */}
          <button
            type="button"
            onClick={handleOpenAIModal}
            disabled={isCreatingBlank}
            className="w-full text-left group relative p-4 rounded-xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] backdrop-blur-xl hover:bg-[#22272B] hover:border-[rgba(241,239,234,0.2)] focus-visible:ring-2 focus-visible:ring-[#F1EFEA] focus-visible:outline-none transition-all duration-200 cursor-pointer shadow-md flex items-start gap-3.5"
          >
            <div className="p-2.5 rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:bg-[#F1EFEA] group-hover:text-[#0D0F10] transition-all shrink-0">
              <PenLine className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-[#F1EFEA] tracking-tight">
                Generate with AI
              </h4>
              <p className="text-[11px] text-[#9A9D96] mt-0.5 leading-normal">
                Describe your form prompt and generate questions and layout automatically.
              </p>
            </div>
          </button>

          {/* Option 1: Blank Form */}
          <button
            type="button"
            onClick={handleCreateBlank}
            disabled={isCreatingBlank}
            className={`w-full text-left group relative p-4 rounded-xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] backdrop-blur-xl hover:bg-[#22272B] hover:border-[rgba(241,239,234,0.2)] focus-visible:ring-2 focus-visible:ring-[#F1EFEA] focus-visible:outline-none transition-all duration-200 cursor-pointer shadow-md flex items-start gap-3.5 ${
              isCreatingBlank ? "opacity-60 pointer-events-none" : ""
            }`}
          >
            <div className="p-2.5 rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:bg-[#F1EFEA] group-hover:text-[#0D0F10] transition-all shrink-0">
              {isCreatingBlank ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-[#F1EFEA] tracking-tight flex items-center gap-2">
                <span>Blank Form</span>
                {isCreatingBlank && <span className="text-[10px] text-amber-400 font-mono">Creating…</span>}
              </h4>
              <p className="text-[11px] text-[#9A9D96] mt-0.5 leading-normal">
                Start with a blank canvas and add fields manually.
              </p>
            </div>
          </button>

          {/* Option 2: Use Template */}
          <button
            type="button"
            onClick={handleUseTemplate}
            disabled={isCreatingBlank}
            className="w-full text-left group relative p-4 rounded-xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] backdrop-blur-xl hover:bg-[#22272B] hover:border-[rgba(241,239,234,0.2)] focus-visible:ring-2 focus-visible:ring-[#F1EFEA] focus-visible:outline-none transition-all duration-200 cursor-pointer shadow-md flex items-start gap-3.5"
          >
            <div className="p-2.5 rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] group-hover:bg-[#F1EFEA] group-hover:text-[#0D0F10] transition-all shrink-0">
              <LayoutTemplate className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-[#F1EFEA] tracking-tight">
                Use Template
              </h4>
              <p className="text-[11px] text-[#9A9D96] mt-0.5 leading-normal">
                Pick from pre-built layouts and tailored themes.
              </p>
            </div>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
