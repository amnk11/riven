"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getCanonicalTheme } from "~/lib/templates";
import { useCreateForm } from "~/hooks/api/form";
import { generalQuestion } from "./content";
import { clearInquiry, type InquiryConfig } from "./inquiry-handoff";

export function CreateInquiry({ brief, inquiry }: { brief: InquiryConfig; inquiry?: string }) {
  const { createFormAsync } = useCreateForm();
  const router = useRouter();
  const busy = useRef(false);
  const [status, setStatus] = useState<"ready" | "creating" | "error">("ready");
  async function createDraft() {
    if (busy.current) return;
    busy.current = true;
    setStatus("creating");
    const first = "What are we making?";
    const template =
      brief.theme === "Neo"
        ? "neo-brutalist"
        : brief.theme === "Sketch"
          ? "sketch"
          : "classic-japanese";
    const theme = getCanonicalTheme(template);
    try {
      const draft = await createFormAsync({
        requestId: inquiry,
        title: "Project inquiry",
        description: "Tell Fieldwork Studio about your project.",
        presentationMode: brief.classic ? "classic" : "conversational",
        theme:
          !brief.classic && brief.theme === "Landscape"
            ? { ...theme, templateId: "typeform-modern" }
            : theme,
        initialFields: [
          {
            label: first,
            type: "SINGLE_SELECT",
            options: Object.keys(brief.prompts),
            isRequired: true,
          },
          ...(brief.branching
            ? Object.entries(brief.prompts).map(([value, label]) => ({
                label,
                type: "LONG_TEXT" as const,
                isRequired: true,
                visibilityRules: [{ sourceFieldKey: first, operator: "EQUALS", value }],
              }))
            : [{ label: generalQuestion, type: "LONG_TEXT" as const, isRequired: true }]),
          ...(brief.contactField
            ? [{ label: "Contact name", type: "SHORT_TEXT" as const, isRequired: false }]
            : []),
        ],
      });
      router.replace("/dashboard/forms/" + draft.id);
      if (inquiry) clearInquiry(inquiry);
    } catch {
      busy.current = false;
      setStatus("error");
    }
  }
  const start = useRef(createDraft);
  useEffect(() => { if (inquiry) void start.current(); }, [inquiry]);
  return (
    <div>
      <button className="rv-primary" disabled={status === "creating"} onClick={createDraft}>
        {status === "creating" ? "Creating draft…" : "Create this inquiry draft"}{" "}
        <ArrowUpRight size={17} />
      </button>
      {!brief.classic && brief.theme === "Landscape" && (
        <small>Step-by-step drafts use the Landscape palette in the Focus layout.</small>
      )}
      {status === "error" && <p role="alert">The draft could not be created. Try again.</p>}
    </div>
  );
}
