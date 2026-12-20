"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Layers,
  Eye,
  ArrowRight,
  CheckCircle2,
  LayoutGrid,
  MessageSquare,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import { STARTER_TEMPLATES, VISUAL_TEMPLATES, type FormTemplate } from "~/lib/templates";
import { TemplatePreviewModal } from "~/components/templates/TemplatePreviewModal";
import { AuthenticThemeCardPreview } from "~/components/templates/AuthenticThemeCardPreview";
import { useCreateForm } from "~/hooks/api/form";
import posthog from "posthog-js";

import { toast } from "sonner";

const CATEGORIES = ["All", "Business", "Events", "HR", "Education", "Marketing"] as const;

export default function TemplatesPage() {
  const router = useRouter();
  const { createFormAsync } = useCreateForm();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedModeFilter, setSelectedModeFilter] = useState<"all" | "classic" | "conversational">("all");
  const [previewTemplate, setPreviewTemplate] = useState<FormTemplate | null>(null);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  // Filter Logic
  const filteredTemplates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return STARTER_TEMPLATES.filter((tpl) => {
      const matchesCategory =
        selectedCategory === "All" || tpl.category.toLowerCase() === selectedCategory.toLowerCase();

      const visualMeta = VISUAL_TEMPLATES.find((v) => v.id === tpl.theme.templateId);
      const tplMode =
        visualMeta?.presentationMode ||
        (tpl.theme.templateId === "typeform-modern" || tpl.theme.templateId === "minimal-float"
          ? "conversational"
          : "classic");

      const matchesMode =
        selectedModeFilter === "all" || tplMode === selectedModeFilter;

      const matchesSearch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        (tpl.theme?.accentBadge && tpl.theme.accentBadge.toLowerCase().includes(q)) ||
        tpl.fields.some((field) => {
          const typeNormalized = field.type.toLowerCase().replace(/_/g, " ");
          const label = field.label.toLowerCase();
          const desc = (field.description || "").toLowerCase();
          const placeholder = (field.placeholder || "").toLowerCase();
          const options = (field.options || []).join(" ").toLowerCase();

          return (
            typeNormalized.includes(q) ||
            field.type.toLowerCase().includes(q) ||
            label.includes(q) ||
            desc.includes(q) ||
            placeholder.includes(q) ||
            options.includes(q)
          );
        });

      return matchesCategory && matchesMode && matchesSearch;
    });
  }, [searchQuery, selectedCategory, selectedModeFilter]);

  const handleUseTemplate = async (template: FormTemplate) => {
    try {
      setCreatingId(template.id);
      const visualMeta = VISUAL_TEMPLATES.find((v) => v.id === template.theme.templateId);
      const presentationMode =
        visualMeta?.presentationMode ||
        (template.theme.templateId === "typeform-modern" || template.theme.templateId === "minimal-float"
          ? "conversational"
          : "classic");

      const created = await createFormAsync({
        title: template.name,
        description: template.description,
        presentationMode,
        theme: template.theme,
        initialFields: template.fields,
      });

      if (created?.id) {
        posthog.capture("form_created_from_template", { template_id: template.id });
        toast.success("Form created from template!");
        router.push(`/dashboard/forms/${created.id}`);
      }
    } catch (err: unknown) {
      console.error("Failed to create form from template:", err);
      toast.error(err instanceof Error ? err.message : "Failed to create form from template. Please try again.");
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground p-6 md:p-8 space-y-8 scrollbar-thin scrollbar-thumb-neutral-800 relative">
      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1.5">
          <h1 className="studio-title text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            Templates &amp; Layouts
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground font-normal">
            Start with a pre-styled template or pick a visual theme and customize fields from scratch.
          </p>
        </div>
      </div>

      {/* Controls: Search, Category Filters, Mode Toggles */}
      <div className="relative z-10 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Instant Search Bar */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              type="text"
              aria-label="Search templates by name, style" placeholder="Search templates by name, style…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card border-border text-foreground placeholder:text-muted-foreground text-xs h-9 rounded-xl focus-visible:border-input focus-visible:ring-0"
            />
          </div>

          {/* Mode Filter Segmented Control */}
          <div className="flex items-center p-1 rounded-xl border border-border bg-card shrink-0">
            <button
              type="button"
              onClick={() => setSelectedModeFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedModeFilter === "all"
                  ? "bg-muted text-foreground border border-border shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Formats
            </button>
            <button
              type="button"
              onClick={() => setSelectedModeFilter("classic")}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedModeFilter === "classic"
                  ? "bg-muted text-foreground border border-border shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="size-3" />
              <span>Classic</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedModeFilter("conversational")}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedModeFilter === "conversational"
                  ? "bg-muted text-foreground border border-border shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MessageSquare className="size-3" />
              <span>Step-by-Step</span>
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-xl transition-all duration-200 shrink-0 border cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground font-bold border-foreground shadow-xs"
                      : "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full py-16 text-center border border-border rounded-lg bg-card">
            <p className="text-sm font-semibold text-foreground">No templates found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search query or category filter.</p>
          </div>
        ) : (
          filteredTemplates.map((template) => (
            <div
              key={template.id}
                className="group relative rounded-lg border border-border bg-card backdrop-blur-xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:border-input hover:shadow-md"
              >
                {/* Authentic Theme Miniature Preview */}
                <AuthenticThemeCardPreview template={template} />

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-foreground tracking-tight line-clamp-1">
                        {template.name}
                      </h3>
                      <Badge variant="outline" className="text-[10px] font-mono border-border text-muted-foreground bg-secondary shrink-0">
                        {template.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-normal">
                      {template.description}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-mono pt-1">
                      <span className="flex items-center gap-1">
                        <Layers className="size-3 text-muted-foreground" />
                        {template.fields.length} Fields
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground capitalize">
                        <CheckCircle2 className="size-3 text-emerald-700 dark:text-emerald-400" />
                        {template.theme.name}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-2 border-t border-border">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewTemplate(template)}
                      className="flex-1 h-9 rounded-xl border-border bg-muted text-foreground hover:bg-accent hover:text-foreground text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="size-3.5 mr-1.5 text-muted-foreground" />
                      <span>Preview</span>
                    </Button>

                    <Button
                      size="sm"
                      disabled={creatingId === template.id}
                      onClick={() => handleUseTemplate(template)}
                      className="flex-1 h-9 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-all shadow-xs cursor-pointer"
                    >
                      <span>{creatingId === template.id ? "Creating..." : "Use Template"}</span>
                      <ArrowRight className="size-3.5 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
      </div>

      {/* Live Preview Modal */}
      <TemplatePreviewModal
        template={previewTemplate}
        open={!!previewTemplate}
        onOpenChange={(open) => !open && setPreviewTemplate(null)}
      />
    </div>
  );
}
