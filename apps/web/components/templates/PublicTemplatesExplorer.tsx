"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Layers,
  ArrowRight,
  LayoutGrid,
  MessageSquare,
  Sparkles,
  Clock,
  Palette,
  ChevronRight,
  Loader2,
  Eye,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import {
  STARTER_TEMPLATES,
  VISUAL_TEMPLATES,
  CANONICAL_THEMES,
  type FormTemplate,
  type FormThemeConfig,
  type TemplateId,
} from "~/lib/templates";
import { LiveTemplatePreviewCanvas } from "~/components/templates/LiveTemplatePreviewCanvas";
import { useCreateForm } from "~/hooks/api/form";
import posthog from "posthog-js";
import { toast } from "sonner";

/* ── Constants ── */

const CATEGORIES = ["All", "Business", "Events", "HR", "Education", "Marketing"] as const;

/** All available canonical themes for the theme switcher */
const THEME_OPTIONS: { id: TemplateId; label: string; icon: string }[] = [
  { id: "neo-brutalist", label: "Neo-Brutalist", icon: "🟡" },
  { id: "sketch", label: "Sketchbook", icon: "📝" },
  { id: "dark-command", label: "Terminal CLI", icon: "💻" },
  { id: "minimal-float", label: "Aerial Glass", icon: "🪟" },
  { id: "modern-minimal", label: "Minimal", icon: "⚪" },
  { id: "corporate", label: "Enterprise", icon: "🏢" },
  { id: "typeform-modern", label: "Centered Focus", icon: "🎯" },
];

/* ── Component ── */

export function PublicTemplatesExplorer() {
  const router = useRouter();
  const { createFormAsync } = useCreateForm();

  // Selection & Filtering State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedModeFilter, setSelectedModeFilter] = useState<"all" | "classic" | "conversational">("all");
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate>(STARTER_TEMPLATES[0]!);
  const [themeOverride, setThemeOverride] = useState<FormThemeConfig | null>(null);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  // Mobile panel toggle
  const [mobilePanel, setMobilePanel] = useState<"list" | "preview">("list");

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

      const matchesMode = selectedModeFilter === "all" || tplMode === selectedModeFilter;

      const matchesSearch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        (tpl.theme?.accentBadge && tpl.theme.accentBadge.toLowerCase().includes(q)) ||
        (tpl.theme?.name && tpl.theme.name.toLowerCase().includes(q)) ||
        tpl.fields.some((field) => {
          const label = field.label.toLowerCase();
          const desc = (field.description || "").toLowerCase();
          return label.includes(q) || desc.includes(q);
        });

      return matchesCategory && matchesMode && matchesSearch;
    });
  }, [searchQuery, selectedCategory, selectedModeFilter]);

  // Use Template Handler
  const handleUseTemplate = async (template: FormTemplate, overrideTheme?: FormThemeConfig | null) => {
    try {
      setCreatingId(template.id);
      const finalTheme = overrideTheme ?? template.theme;
      const visualMeta = VISUAL_TEMPLATES.find(
        (v) => v.id === (finalTheme.templateId || template.theme.templateId),
      );
      const presentationMode =
        visualMeta?.presentationMode ||
        (finalTheme.templateId === "typeform-modern" || finalTheme.templateId === "minimal-float"
          ? "conversational"
          : "classic");

      const created = await createFormAsync({
        title: template.name,
        description: template.description,
        presentationMode,
        theme: finalTheme,
        initialFields: template.fields,
      });

      posthog.capture("form_created_from_template", {
        template_id: template.id,
        theme_id: finalTheme.templateId,
      });

      toast.success("Form created from template!");
      if (created?.id) {
        router.push(`/dashboard/forms/${created.id}`);
      }
    } catch (err: unknown) {
      console.error("Failed to create form from template:", err);
      const errObj = err as { message?: string; data?: { code?: string } } | null;
      if (errObj?.message?.includes("UNAUTHORIZED") || errObj?.data?.code === "UNAUTHORIZED") {
        toast.info("Please sign up or log in to use this template.");
        router.push(`/signup?redirect=/dashboard/templates&useTemplate=${template.id}`);
        return;
      }
      toast.error(errObj?.message || "Failed to create form from template. Please try again.");
    } finally {
      setCreatingId(null);
    }
  };

  // Theme Switcher Handler
  const handleThemeSwitch = (themeId: TemplateId) => {
    const canonical = CANONICAL_THEMES[themeId];
    if (canonical) {
      setThemeOverride({ ...canonical });
    }
  };

  const activeTheme = themeOverride ?? selectedTemplate.theme;
  const activeThemeId = (activeTheme.templateId as TemplateId) || "modern-minimal";

  return (
    <div className="w-full">
      {/* ═══════════════════════════════════════════════════════════════════
          DESKTOP: Split-View Studio Layout (lg+)
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="hidden lg:flex w-full rounded-lg border border-border bg-card backdrop-blur-xl overflow-hidden shadow-md" style={{ height: "calc(100vh - 260px)", minHeight: "600px" }}>
        {/* ── Left Panel: Template Selector ── */}
        <div className="w-[400px] shrink-0 border-r border-border flex flex-col bg-background/50">
          {/* Search */}
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                type="text"
                aria-label="Search templates" placeholder="Search templates…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground text-xs rounded-xl focus:border-input"
              />
            </div>
          </div>

          {/* Mode & Category Filters */}
          <div className="px-4 py-3 border-b border-border space-y-3">
            {/* Mode Filter */}
            <div className="flex items-center gap-1">
              {(
                [
                  { key: "all", label: "All", icon: Sparkles },
                  { key: "classic", label: "Classic", icon: LayoutGrid },
                  { key: "conversational", label: "Step-by-Step", icon: MessageSquare },
                ] as const
              ).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedModeFilter(key)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    selectedModeFilter === key
                      ? "bg-muted text-foreground border border-border shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Category Chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg transition-all shrink-0 border cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground font-bold border-foreground shadow-xs"
                      : "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Template List */}
          <div className="flex-1 overflow-y-auto scrollbar-none">
            {filteredTemplates.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-foreground">No templates found</p>
                <p className="text-xs text-muted-foreground mt-1">Try a different search or category.</p>
              </div>
            ) : (
              filteredTemplates.map((template) => {
                const isActive = selectedTemplate.id === template.id;
                const visualMeta = VISUAL_TEMPLATES.find((v) => v.id === template.theme.templateId);
                const mode = visualMeta?.presentationMode || "classic";

                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplate(template);
                      setThemeOverride(null); // Reset theme override when switching templates
                    }}
                    className={`w-full text-left px-4 py-3.5 border-b border-border transition-all cursor-pointer group ${
                      isActive
                        ? "bg-secondary border-l-2 border-l-studio-brand"
                        : "hover:bg-card border-l-2 border-l-transparent"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3
                          className={`text-sm font-bold tracking-tight truncate ${
                            isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                          }`}
                        >
                          {template.name}
                        </h3>
                        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5 leading-relaxed">
                          {template.description}
                        </p>
                        <div className="flex items-center gap-2.5 mt-1.5 text-[10px] text-muted-foreground font-mono">
                          <span className="flex items-center gap-1">
                            <Layers className="size-2.5" />
                            {template.fields.length}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="size-2.5" />
                            {template.estimatedTime}
                          </span>
                          <span className="capitalize flex items-center gap-1">
                            {mode === "conversational" ? (
                              <MessageSquare className="size-2.5" />
                            ) : (
                              <LayoutGrid className="size-2.5" />
                            )}
                            {mode}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        <Badge
                          variant="outline"
                          className="text-[9px] font-mono border-border text-muted-foreground bg-secondary"
                        >
                          {template.category}
                        </Badge>
                        <ChevronRight
                          className={`size-3.5 transition-all ${
                            isActive ? "text-studio-brand" : "text-muted-foreground opacity-0 group-hover:opacity-100"
                          }`}
                        />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Theme Switcher */}
          <div className="border-t border-border p-4 space-y-3 bg-background/80">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              <Palette className="size-3" />
              <span>Switch Theme</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleThemeSwitch(opt.id)}
                  className={`flex flex-col items-center gap-1 px-1.5 py-2 rounded-xl text-center transition-all cursor-pointer border ${
                    activeThemeId === opt.id
                      ? "bg-muted border-input text-foreground shadow-xs"
                      : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                  title={opt.label}
                >
                  <span className="text-base leading-none">{opt.icon}</span>
                  <span className="text-[9px] font-semibold leading-tight truncate w-full">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* CTA Button */}
          <div className="p-4 border-t border-border bg-background space-y-2.5">
            <Button
              size="sm"
              disabled={creatingId === selectedTemplate.id}
              onClick={() => handleUseTemplate(selectedTemplate, themeOverride)}
              className="w-full h-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-all shadow-xs cursor-pointer"
            >
              {creatingId === selectedTemplate.id ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <span>Use this Template</span>
                  <ArrowRight className="size-3.5 ml-1.5" />
                </>
              )}
            </Button>
            
            <Link
              href={`/templates/${selectedTemplate.id}`}
              className="w-full h-9 flex items-center justify-center rounded-xl border border-border bg-card text-muted-foreground font-semibold text-[11px] hover:text-foreground hover:bg-secondary transition-all cursor-pointer"
            >
              View Page Details &rarr;
            </Link>
          </div>
        </div>

        {/* ── Right Panel: Live Form Preview ── */}
        <div className="flex-1 flex flex-col min-w-0">
          <LiveTemplatePreviewCanvas
            key={`${selectedTemplate.id}-${activeThemeId}`}
            template={selectedTemplate}
            themeOverride={themeOverride ?? undefined}
          />
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          MOBILE / TABLET: Stacked Layout (<lg)
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="lg:hidden w-full space-y-0">
        {/* Mobile Toggle Tabs */}
        <div className="flex items-center bg-card rounded-t-2xl border border-b-0 border-border overflow-hidden">
          <button
            type="button"
            onClick={() => setMobilePanel("list")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold transition-all cursor-pointer border-b-2 ${
              mobilePanel === "list"
                ? "text-foreground border-b-[#D83A1E] bg-secondary"
                : "text-muted-foreground border-b-transparent hover:text-foreground"
            }`}
          >
            <Layers className="size-3.5" />
            <span>Templates</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel("preview")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold transition-all cursor-pointer border-b-2 ${
              mobilePanel === "preview"
                ? "text-foreground border-b-[#D83A1E] bg-secondary"
                : "text-muted-foreground border-b-transparent hover:text-foreground"
            }`}
          >
            <Eye className="size-3.5" />
            <span>Live Preview</span>
          </button>
        </div>

        {/* Mobile: Template Selection Panel */}
        {mobilePanel === "list" && (
          <div className="border border-t-0 border-border bg-card rounded-b-2xl overflow-hidden">
            {/* Search */}
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input
                  type="text"
                  aria-label="Search templates" placeholder="Search templates…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground text-xs rounded-xl"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="px-3 py-2.5 border-b border-border space-y-2.5">
              {/* Mode */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { key: "all", label: "All", icon: Sparkles },
                    { key: "classic", label: "Classic", icon: LayoutGrid },
                    { key: "conversational", label: "Step-by-Step", icon: MessageSquare },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedModeFilter(key)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      selectedModeFilter === key
                        ? "bg-muted text-foreground border border-border shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="size-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Categories */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg transition-all shrink-0 border cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-primary text-primary-foreground font-bold border-foreground shadow-xs"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Template List */}
            <div className="max-h-[50vh] overflow-y-auto scrollbar-none">
              {filteredTemplates.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-semibold text-foreground">No templates found</p>
                  <p className="text-xs text-muted-foreground mt-1">Try a different search.</p>
                </div>
              ) : (
                filteredTemplates.map((template) => {
                  const isActive = selectedTemplate.id === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplate(template);
                        setThemeOverride(null);
                        setMobilePanel("preview");
                      }}
                      className={`w-full text-left px-3.5 py-3 border-b border-border transition-all cursor-pointer ${
                        isActive
                          ? "bg-secondary border-l-2 border-l-studio-brand"
                          : "hover:bg-card border-l-2 border-l-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3
                            className={`text-sm font-bold truncate ${
                              isActive ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {template.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground font-mono">
                            <span>{template.fields.length} fields</span>
                            <span>•</span>
                            <span>{template.estimatedTime}</span>
                            <span>•</span>
                            <span>{template.category}</span>
                          </div>
                        </div>
                        <ChevronRight className={`size-4 shrink-0 ${isActive ? "text-studio-brand" : "text-muted-foreground"}`} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Mobile: Live Preview Panel */}
        {mobilePanel === "preview" && (
          <div className="border border-t-0 border-border bg-card rounded-b-2xl overflow-hidden">
            {/* Selected Template Info Bar */}
            <div className="flex flex-col gap-2 px-3.5 py-2.5 border-b border-border bg-background/60">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-foreground truncate">{selectedTemplate.name}</h3>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {selectedTemplate.fields.length} fields • {selectedTemplate.estimatedTime}
                  </span>
                </div>
                <Button
                  size="sm"
                  disabled={creatingId === selectedTemplate.id}
                  onClick={() => handleUseTemplate(selectedTemplate, themeOverride)}
                  className="h-8 px-3 rounded-lg bg-primary text-primary-foreground font-bold text-[11px] hover:bg-primary/90 cursor-pointer shrink-0"
                >
                  {creatingId === selectedTemplate.id ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <>
                      <span>Use</span>
                      <ArrowRight className="size-3 ml-1" />
                    </>
                  )}
                </Button>
              </div>
              <Link
                href={`/templates/${selectedTemplate.id}`}
                className="w-full text-center py-1.5 rounded-lg border border-border bg-card text-muted-foreground text-[10px] hover:text-foreground"
              >
                View SEO Page & Details &rarr;
              </Link>
            </div>

            {/* Theme Switcher (Horizontal Scroll) */}
            <div className="px-3 py-2.5 border-b border-border bg-background/40">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleThemeSwitch(opt.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer shrink-0 border ${
                      activeThemeId === opt.id
                        ? "bg-muted border-input text-foreground shadow-xs"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Preview */}
            <div style={{ height: "calc(100vh - 380px)", minHeight: "400px" }}>
              <LiveTemplatePreviewCanvas
                key={`mobile-${selectedTemplate.id}-${activeThemeId}`}
                template={selectedTemplate}
                themeOverride={themeOverride ?? undefined}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
