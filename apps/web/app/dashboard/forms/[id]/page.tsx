"use client";

import { use, useEffect, useState, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  DragStartEvent,
  DragEndEvent,
  pointerWithin,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  ArrowLeft,
  EyeIcon,
  GlobeIcon,
  Share2,
  Blocks,
  LayoutGrid,
  GitBranch,
  MoreVertical,
  Plus,
  Sliders,
  Layers,
  Keyboard,
  Bot,
  Loader2,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "~/components/ui/sheet";
import { FormAiEditorSheet } from "~/components/ai/FormAiEditorSheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "~/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { calculateFractionalIndex } from "~/lib/ordering";
import {
  useGetOwnerForm,
  useGetFields,
  useCreateField,
  useUpdateField,
  useReorderFields,
  useDeleteField,
  useTogglePublish,
  useUpdateForm,
} from "~/hooks/api/form";
import dynamic from "next/dynamic";
import { SidebarPalette } from "~/components/form-builder/SidebarPalette";
import { FormCanvas } from "~/components/form-builder/FormCanvas";
import { PropertyInspector } from "~/components/form-builder/PropertyInspector";
import { DragOverlayCard } from "~/components/form-builder/DragOverlayCard";
import { ShareModal } from "~/components/form-builder/ShareModal";
import posthog from "posthog-js";

const FlowCanvas = dynamic(
  () => import("~/components/form-builder/flow/FlowCanvas").then((mod) => mod.FlowCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 h-full w-full bg-card flex items-center justify-center text-xs text-muted-foreground">
        Loading Flow Canvas...
      </div>
    ),
  }
);
import {
  CatalogFieldItem,
  FieldRowData,
  FIELD_CATALOG,
  FieldType,
} from "~/components/form-builder/types";
import type { FormThemeConfig } from "~/components/public-form/FormThemeContext";
import type { VisualFlowData } from "~/components/form-builder/flow/FlowCanvas";

export default function FormBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: formId } = use(params);

  const { form, isLoading: isFormLoading } = useGetOwnerForm(formId);
  const { fields: serverFields, isLoading: isFieldsLoading } = useGetFields(formId);
  const { createFieldAsync } = useCreateField(formId);
  const { updateFieldAsync } = useUpdateField(formId);
  const { reorderFieldsAsync } = useReorderFields(formId);
  const { deleteFieldAsync } = useDeleteField(formId);
  const { togglePublishAsync } = useTogglePublish(formId);
  const { updateFormAsync } = useUpdateForm(formId);

  // Builder Mode & Sidebar State
  const [builderMode, setBuilderMode] = useState<"classic" | "flow">("classic");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [mobileReorderMode, setMobileReorderMode] = useState(false);
  const [aiEditorOpen, setAiEditorOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved" | "error">("saved");

  // Local state for form title & description
  const [formTitle, setFormTitle] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");

  // Local state for optimistic drag & drop updates
  const [localFields, setLocalFields] = useState<FieldRowData[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  // Sync server form to local state once initially
  const isFormInitializedRef = useRef(false);
  useEffect(() => {
    if (form && !isFormInitializedRef.current) {
      setFormTitle(form.title || "");
      setFormDescription(form.description || "");
      isFormInitializedRef.current = true;
    }
  }, [form]);

  const handleUpdateFormInfo = useCallback(
    async (updates: { title?: string; description?: string; presentationMode?: string; theme?: FormThemeConfig }) => {
      if (updates.title !== undefined) setFormTitle(updates.title);
      if (updates.description !== undefined) setFormDescription(updates.description);

      try {
        setSaveStatus("saving");
        await updateFormAsync({
          formId,
          title: updates.title,
          description: updates.description,
          presentationMode: updates.presentationMode,
          theme: updates.theme,
        });
        setSaveStatus("saved");
      } catch (err) {
        console.error("Failed to update form info:", err);
        setSaveStatus("error");
        toast.error("Failed to save form settings");
      }
    },
    [formId, updateFormAsync]
  );

  const handleSaveVisualFlow = useCallback(
    async (flowData: VisualFlowData) => {
      try {
        setSaveStatus("saving");
        await updateFormAsync({
          formId,
          visualFlow: flowData,
        });
        setSaveStatus("saved");
      } catch (err) {
        console.error("Failed to save visual flow:", err);
        setSaveStatus("error");
        toast.error("Failed to save flow canvas layout");
      }
    },
    [formId, updateFormAsync]
  );

  // Active item during drag
  const [activeCatalogItem, setActiveCatalogItem] = useState<CatalogFieldItem | null>(null);
  const [activeCanvasField, setActiveCanvasField] = useState<FieldRowData | null>(null);

  // Modals
  const [shareOpen, setShareOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Sync server fields to local fields when serverFields updates
  useEffect(() => {
    if (serverFields) {
      setLocalFields(serverFields as FieldRowData[]);
    }
  }, [serverFields]);

  // Pointer & Keyboard sensors for @dnd-kit
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const publicUrl = useMemo(() => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/form/${formId}`;
    }
    return `/form/${formId}`;
  }, [formId]);

  const selectedField = useMemo(() => {
    return localFields.find((f) => f.id === selectedFieldId) || null;
  }, [localFields, selectedFieldId]);

  // Handlers for Form Status & Sharing
  const handleTogglePublish = async () => {
    if (!form) return;
    const nextPublished = !form.isPublished;
    await togglePublishAsync({ formId, isPublished: nextPublished });
    if (nextPublished) {
      posthog.capture("form_published", { field_count: localFields.length });
      setShareOpen(true);
    }
  };

  // Handlers for Field Operations
  const handleCreateField = async (catalogItem: CatalogFieldItem) => {
    const created = await createFieldAsync({
      formId,
      label: catalogItem.defaultValues.label,
      type: catalogItem.type,
      description: catalogItem.defaultValues.description,
      placeholder: catalogItem.defaultValues.placeholder,
      options: catalogItem.defaultValues.options,
      isRequired: catalogItem.defaultValues.isRequired ?? false,
    });
    if (created?.id) {
      posthog.capture("form_field_added", { field_type: catalogItem.type });
      setSelectedFieldId(created.id);
    }
  };

  const handleCreateFieldFromType = async (type: FieldType) => {
    const catalogItem = FIELD_CATALOG.find((item) => item.type === type) || FIELD_CATALOG[0]!;
    await handleCreateField(catalogItem);
  };

  const handleDuplicateField = async (field: FieldRowData) => {
    const created = await createFieldAsync({
      formId,
      label: `${field.label} (Copy)`,
      type: field.type,
      description: field.description || undefined,
      placeholder: field.placeholder || undefined,
      options: field.options || undefined,
      isRequired: field.isRequired,
    });
    if (created?.id) {
      setSelectedFieldId(created.id);
    }
  };

  const localFieldsRef = useRef(localFields);
  useEffect(() => {
    localFieldsRef.current = localFields;
  }, [localFields]);

  const handleDuplicateFieldById = async (id: string) => {
    const target = localFields.find((f) => f.id === id);
    if (target) await handleDuplicateField(target);
  };

  const handleMoveField = useCallback(
    async (fieldId: string, direction: "up" | "down") => {
      const currentFields = localFieldsRef.current;
      const index = currentFields.findIndex((f) => f.id === fieldId);
      if (index === -1) return;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= currentFields.length) return;

      const reordered = arrayMove(currentFields, index, targetIndex);
      const prevField = reordered[targetIndex - 1];
      const nextField = reordered[targetIndex + 1];
      const calculatedIndexStr = calculateFractionalIndex(prevField?.index, nextField?.index);

      const updatedLocalFields = reordered.map((f) =>
        f.id === fieldId ? ({ ...f, index: calculatedIndexStr } as FieldRowData) : f
      );

      setLocalFields(updatedLocalFields);

      try {
        const res = await reorderFieldsAsync({
          formId,
          fieldId,
          newIndex: calculatedIndexStr,
          orderedFieldIds: updatedLocalFields.map((f) => f.id),
        });

        if (res?.updatedFields && res.updatedFields.length > 0) {
          const indexMap = new Map(res.updatedFields.map((uf) => [uf.id, uf.index]));
          setLocalFields((current) =>
            current.map((f) =>
              indexMap.has(f.id) ? ({ ...f, index: indexMap.get(f.id)! } as FieldRowData) : f
            )
          );
        }
      } catch {
        toast.error("Failed to reorder field");
        setLocalFields(currentFields);
      }
    },
    [formId, reorderFieldsAsync]
  );

  const handleUpdateField = useCallback(
    async (fieldId: string, updates: Partial<FieldRowData>) => {
      setLocalFields((prev) =>
        prev.map((f) => (f.id === fieldId ? ({ ...f, ...updates } as FieldRowData) : f))
      );

      try {
        setSaveStatus("saving");
        await updateFieldAsync({
          fieldId,
          label: updates.label,
          type: updates.type,
          description: updates.description,
          placeholder: updates.placeholder,
          options: updates.options,
          logicRules: updates.logicRules,
          visibilityRules: updates.visibilityRules,
          visibilityLogicOperator: updates.visibilityLogicOperator,
          isRequired: updates.isRequired,
        });
        setSaveStatus("saved");
      } catch (err) {
        console.error("Failed to update field:", err);
        setSaveStatus("error");
        toast.error("Failed to save field changes");
      }
    },
    [updateFieldAsync]
  );

  const handleDeleteField = useCallback(
    async (fieldId: string) => {
      setLocalFields((prev) => prev.filter((f) => f.id !== fieldId));
      setSelectedFieldId((prev) => (prev === fieldId ? null : prev));
      await deleteFieldAsync({ fieldId });
      posthog.capture("form_field_deleted");
    },
    [deleteFieldAsync]
  );

  // Keyboard Shortcuts Handler (Power-user shortcuts with strict input safety)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      // 1. Help Modal Shortcut: "?"
      if (e.key === "?" && !isInputFocused && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      // 2. Escape: Deselect active field or dismiss modals
      if (e.key === "Escape") {
        if (selectedFieldId) {
          setSelectedFieldId(null);
        }
        return;
      }

      // 3. Force Sync / Save: Ctrl+S or Cmd+S
      if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        toast.success("Changes synced & saved");
        return;
      }

      // 4. Delete selected field: Delete or Backspace (ONLY when not typing inside an input)
      if ((e.key === "Delete" || e.key === "Backspace") && !isInputFocused && selectedFieldId) {
        e.preventDefault();
        handleDeleteField(selectedFieldId);
        toast.info("Field removed");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedFieldId, handleDeleteField]);

  const handleReorderFieldsFromFlow = useCallback(
    async (reorderedIds: string[], movedFieldId: string) => {
      const fieldMap = new Map(localFields.map((f) => [f.id, f]));
      const reordered = reorderedIds.map((id) => fieldMap.get(id)).filter(Boolean) as FieldRowData[];

      const newIndex = reordered.findIndex((f) => f.id === movedFieldId);
      if (newIndex === -1) return;

      const prevField = reordered[newIndex - 1];
      const nextField = reordered[newIndex + 1];

      const calculatedIndexStr = calculateFractionalIndex(prevField?.index, nextField?.index);
      const previousFields = [...localFields];

      const updatedLocalFields = reordered.map((f) =>
        f.id === movedFieldId ? ({ ...f, index: calculatedIndexStr } as FieldRowData) : f
      );

      setLocalFields(updatedLocalFields);

      try {
        const res = await reorderFieldsAsync({
          formId,
          fieldId: movedFieldId,
          newIndex: calculatedIndexStr,
          orderedFieldIds: updatedLocalFields.map((f) => f.id),
        });

        if (res?.updatedFields && res.updatedFields.length > 0) {
          const indexMap = new Map(res.updatedFields.map((uf) => [uf.id, uf.index]));
          setLocalFields((current) =>
            current.map((f) =>
              indexMap.has(f.id) ? ({ ...f, index: indexMap.get(f.id)! } as FieldRowData) : f
            )
          );
        }
      } catch (err: unknown) {
        setLocalFields(previousFields);
        toast.error(err instanceof Error ? err.message : "Failed to reorder fields. Rolling back.");
      }
    },
    [formId, localFields, reorderFieldsAsync]
  );

  // Drag Events for DND-Kit
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;

    if (activeData?.isCatalogItem) {
      setActiveCatalogItem(activeData.catalogItem as CatalogFieldItem);
    } else if (activeData?.isCanvasField) {
      setActiveCanvasField(activeData.field as FieldRowData);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCatalogItem(null);
    setActiveCanvasField(null);

    if (!over) return;

    const activeData = active.data.current;

    if (activeData?.isCatalogItem) {
      const catalogItem = activeData.catalogItem as CatalogFieldItem;
      await handleCreateField(catalogItem);
      return;
    }

    if (activeData?.isCanvasField && active.id !== over.id) {
      const oldIndex = localFields.findIndex((item) => item.id === active.id);
      const newIndex = localFields.findIndex((item) => item.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const previousFields = [...localFields];
        const reordered = arrayMove(localFields, oldIndex, newIndex);

        // Calculate surrounding indexes in reordered array
        const prevField = reordered[newIndex - 1];
        const nextField = reordered[newIndex + 1];

        const calculatedIndexStr = calculateFractionalIndex(
          prevField?.index,
          nextField?.index
        );

        // Update local state with new index optimistically
        const updatedLocalFields = reordered.map((f) =>
          f.id === active.id ? ({ ...f, index: calculatedIndexStr } as FieldRowData) : f
        );
        setLocalFields(updatedLocalFields);

        try {
          const res = await reorderFieldsAsync({
            formId,
            fieldId: String(active.id),
            newIndex: calculatedIndexStr,
            orderedFieldIds: updatedLocalFields.map((f) => f.id),
          });

          if (res?.updatedFields && res.updatedFields.length > 0) {
            const indexMap = new Map(res.updatedFields.map((uf) => [uf.id, uf.index]));
            setLocalFields((current) =>
              current.map((f) =>
                indexMap.has(f.id) ? ({ ...f, index: indexMap.get(f.id)! } as FieldRowData) : f
              )
            );
          }
        } catch (err: unknown) {
          // Rollback on failure
          setLocalFields(previousFields);
          toast.error(err instanceof Error ? err.message : "Failed to reorder field. Rolling back.");
        }
      }
    }
  };

  return (
    <div className="relative flex flex-col h-screen overflow-hidden bg-background text-foreground selection:bg-secondary">
      {/* Top Studio Toolbar */}
      <header className="h-14 shrink-0 px-4 md:px-6 border-b border-border bg-card/90 backdrop-blur-2xl flex items-center justify-between gap-4 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" className="size-8 rounded-lg text-muted-foreground hover:text-foreground" asChild>
            <Link href="/dashboard/forms">
              <ArrowLeft className="size-4" />
              <span className="sr-only">Back to forms</span>
            </Link>
          </Button>

          <div className="h-4 w-px bg-border" />

          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-foreground truncate max-w-xs sm:max-w-md">
              {isFormLoading ? "Loading..." : formTitle || "Untitled Form"}
            </h1>

            {form && (
              <Badge
                variant={form.isPublished ? "default" : "secondary"}
                className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  form.isPublished
                    ? "bg-primary text-primary-foreground font-bold"
                    : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                {form.isPublished ? "Published" : "Draft"}
              </Badge>
            )}

            {/* Live Autosave Indicator */}
            {saveStatus === "saving" && (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-[10px] font-mono text-indigo-700 dark:text-indigo-400">
                <Loader2 className="size-2.5 animate-spin" />
                <span>Saving…</span>
              </div>
            )}
            {saveStatus === "saved" && (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span>Saved</span>
              </div>
            )}
            {saveStatus === "unsaved" && (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/10 text-[10px] font-mono text-amber-700 dark:text-amber-400">
                <span className="size-1.5 rounded-full bg-amber-400" />
                <span>Unsaved changes</span>
              </div>
            )}
            {saveStatus === "error" && (
              <button
                type="button"
                onClick={() => {
                  handleUpdateFormInfo({ title: formTitle, description: formDescription });
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-rose-500/30 bg-rose-500/10 text-[10px] font-mono text-rose-700 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                title="Click to retry saving"
              >
                <span className="size-1.5 rounded-full bg-rose-400" />
                <span>Couldn&apos;t save (Retry)</span>
              </button>
            )}
          </div>
        </div>

        {/* Segmented View Mode Switcher */}
        <div className="hidden sm:flex items-center p-1 rounded-xl border border-border bg-muted">
          <button
            onClick={() => setBuilderMode("classic")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              builderMode === "classic"
                ? "bg-secondary text-foreground border border-input shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            }`}
          >
            <LayoutGrid className="size-3.5" />
            <span>Classic</span>
          </button>

          <button
            onClick={() => setBuilderMode("flow")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              builderMode === "flow"
                ? "bg-secondary text-foreground border border-input shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            }`}
          >
            <GitBranch className="size-3.5" />
            <span>Flow Builder</span>
          </button>
        </div>

        {/* Right Toolbar Controls - Desktop */}
        <div className="hidden md:flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-full border-studio-brand/30 bg-studio-brand/10 text-foreground hover:bg-studio-brand/20 hover:border-studio-brand/50 text-xs font-medium px-3.5 gap-1.5 cursor-pointer shadow-xs"
            onClick={() => setAiEditorOpen(true)}
          >
            <Bot className="size-3.5 text-studio-brand" />
            <span>AI Assistant</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => setShortcutsOpen(true)}
            title="Keyboard Shortcuts (?)"
          >
            <Keyboard className="size-4" />
            <span className="sr-only">Keyboard Shortcuts</span>
          </Button>

          {form?.isPublished && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-full border-border bg-secondary text-foreground hover:bg-muted hover:text-foreground backdrop-blur-md text-xs font-medium px-3.5"
                onClick={() => setShareOpen(true)}
              >
                <Share2 className="size-3.5 mr-1.5 text-muted-foreground" />
                <span>Share</span>
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 rounded-full border-border bg-secondary text-foreground hover:bg-muted hover:text-foreground backdrop-blur-md text-xs font-medium px-3.5"
              >
                <Link href={`/dashboard/forms/${formId}/integrations`}>
                  <Blocks className="size-3.5 mr-1.5 text-muted-foreground" />
                  <span>Integrations</span>
                </Link>
              </Button>
            </>
          )}

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 rounded-full border-border bg-secondary text-foreground hover:bg-muted hover:text-foreground backdrop-blur-md text-xs font-medium px-3.5"
          >
            <Link href={`/form/${formId}?preview=true`} target="_blank">
              <EyeIcon className="size-3.5 mr-1.5 text-muted-foreground" />
              <span>Preview</span>
            </Link>
          </Button>

          <Button
            size="sm"
            onClick={handleTogglePublish}
            className={`h-8 rounded-full text-xs font-medium px-4 shadow-sm transition-all duration-200 cursor-pointer ${
              form?.isPublished
                ? "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground border border-border"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            <GlobeIcon className="size-3.5 mr-1.5" />
            <span>{form?.isPublished ? "Unpublish" : "Publish Form"}</span>
          </Button>
        </div>

        {/* Mobile View Toggle & Actions */}
        <div className="flex md:hidden items-center gap-1.5">
          <Button
            size="sm"
            onClick={handleTogglePublish}
            className={`h-8 px-2.5 rounded-full text-xs font-medium ${
              form?.isPublished
                ? "bg-muted text-muted-foreground border border-border"
                : "bg-primary text-primary-foreground"
            }`}
          >
            <GlobeIcon className="size-3.5 mr-1" />
            <span>{form?.isPublished ? "Live" : "Publish"}</span>
          </Button>

          {form?.isPublished && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2.5 rounded-full border-border bg-secondary text-foreground"
              onClick={() => setShareOpen(true)}
            >
              <Share2 className="size-3.5" />
              <span className="sr-only">Share</span>
            </Button>
          )}

          {/* Mobile Overflow Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <MoreVertical className="size-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-secondary border-border text-foreground rounded-xl shadow-md">
              <DropdownMenuItem onClick={() => setAiEditorOpen(true)} className="text-xs cursor-pointer py-2 text-foreground hover:bg-muted">
                <Bot className="size-3.5 mr-2 text-studio-brand" />
                AI Assistant
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-xs cursor-pointer py-2 text-foreground hover:bg-muted">
                <Link href={`/form/${formId}?preview=true`} target="_blank">
                  <EyeIcon className="size-3.5 mr-2 text-muted-foreground" />
                  Preview Form
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-xs cursor-pointer py-2 text-foreground hover:bg-muted">
                <Link href={`/dashboard/forms/${formId}/integrations`}>
                  <Blocks className="size-3.5 mr-2 text-muted-foreground" />
                  Integrations
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setBuilderMode(builderMode === "classic" ? "flow" : "classic")}
                className="text-xs cursor-pointer py-2 border-t border-border mt-1 text-foreground hover:bg-muted"
              >
                {builderMode === "classic" ? (
                  <>
                    <GitBranch className="size-3.5 mr-2 text-studio-brand" />
                    Switch to Flow Mode
                  </>
                ) : (
                  <>
                    <LayoutGrid className="size-3.5 mr-2 text-studio-brand" />
                    Switch to Classic Mode
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Studio Body */}
      {builderMode === "classic" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 flex overflow-hidden relative z-10 pb-20 lg:pb-0">
            {/* Desktop Left Sidebar */}
            <div className="hidden lg:flex shrink-0 h-full">
              <SidebarPalette isOpen={sidebarOpen} onToggle={() => setSidebarOpen((prev) => !prev)} />
            </div>

            <main className="flex-1 flex flex-col bg-background overflow-hidden relative w-full">
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 size-120 bg-secondary blur-[150px] pointer-events-none rounded-full" />

              <FormCanvas
                formTitle={formTitle}
                formDescription={formDescription}
                fields={localFields}
                selectedFieldId={selectedFieldId}
                onSelectField={(id) => {
                  setSelectedFieldId(id);
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    setMobileInspectorOpen(true);
                  }
                }}
                onDuplicateField={handleDuplicateField}
                onDeleteField={handleDeleteField}
                onMoveField={handleMoveField}
                reorderMode={mobileReorderMode}
                isLoading={isFieldsLoading}
              />
            </main>

            {/* Desktop Right Property Inspector */}
            <div className="hidden lg:flex shrink-0 h-full">
              <PropertyInspector
                selectedField={selectedField}
                allFields={localFields}
                formTitle={formTitle}
                formDescription={formDescription}
                presentationMode={form?.presentationMode}
                formTheme={form?.theme as FormThemeConfig | null | undefined}
                saveStatus={saveStatus}
                onUpdateField={handleUpdateField}
                onDeleteField={handleDeleteField}
                onUpdateFormInfo={handleUpdateFormInfo}
              />
            </div>
          </div>

          <DragOverlay dropAnimation={null}>
            {activeCatalogItem ? (
              <DragOverlayCard catalogItem={activeCatalogItem} />
            ) : activeCanvasField ? (
              <DragOverlayCard canvasField={activeCanvasField} />
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="flex-1 flex overflow-hidden relative z-10 pb-20 lg:pb-0">
          <main className="flex-1 relative bg-background overflow-hidden w-full">
            <FlowCanvas
              fields={localFields}
              selectedFieldId={selectedFieldId}
              onSelectField={(id) => {
                setSelectedFieldId(id);
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  setMobileInspectorOpen(true);
                }
              }}
              onAddField={handleCreateFieldFromType}
              onDeleteField={handleDeleteField}
              onDuplicateField={handleDuplicateFieldById}
              onSaveVisualFlow={handleSaveVisualFlow}
              savedVisualFlow={form?.visualFlow as VisualFlowData | null | undefined}
              onReorderFields={handleReorderFieldsFromFlow}
            />
          </main>

          <div className="hidden lg:flex shrink-0 h-full">
            <PropertyInspector
              selectedField={selectedField}
              allFields={localFields}
              formTitle={formTitle}
              formDescription={formDescription}
              presentationMode={form?.presentationMode}
              formTheme={form?.theme as FormThemeConfig | null | undefined}
              saveStatus={saveStatus}
              onUpdateField={handleUpdateField}
              onDeleteField={handleDeleteField}
              onUpdateFormInfo={handleUpdateFormInfo}
            />
          </div>
        </div>
      )}

      {/* Mobile Classic Builder action bar. Flow mode uses its own compact canvas bar. */}
      {builderMode === "classic" && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-card border-t border-border backdrop-blur-xl flex items-center justify-around gap-2 px-3 pt-2 mobile-safe-bottom z-40">
          <Button
            onClick={() => setMobilePaletteOpen(true)}
            className="h-11 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center gap-2 shadow-lg"
          >
            <Plus className="size-4 shrink-0" />
            <span>Add Field</span>
          </Button>

          <Button
            variant={mobileReorderMode ? "default" : "outline"}
            onClick={() => setMobileReorderMode((current) => !current)}
            className={`h-11 px-3 rounded-xl font-medium text-xs flex items-center gap-2 ${
              mobileReorderMode ? "bg-primary text-primary-foreground" : "border-border bg-card text-foreground"
            }`}
          >
            <Layers className="size-4 shrink-0" />
            <span>{mobileReorderMode ? "Done" : "Reorder"}</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => setMobileInspectorOpen(true)}
            className="h-11 px-3 rounded-xl border-border bg-card text-foreground font-medium text-xs flex items-center gap-2"
          >
            <Sliders className="size-4 shrink-0 text-muted-foreground" />
            <span>{selectedField ? "Edit Field" : "Form Settings"}</span>
          </Button>
        </div>
      )}

      {/* Mobile Field Library Sheet */}
      <Sheet open={mobilePaletteOpen} onOpenChange={setMobilePaletteOpen}>
        <SheetContent side="bottom" showCloseButton className="mobile-sheet-height bg-card border-t border-border text-foreground p-0 flex flex-col">
          <SheetHeader className="p-4 border-b border-border text-left">
            <SheetTitle className="flex items-center gap-2 text-foreground text-base">
              <Layers className="size-4 text-muted-foreground" />
              <span>Field Library</span>
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-hidden">
            <SidebarPalette
              isOpen={true}
              onSelectCatalogItem={async (catalogItem) => {
                await handleCreateField(catalogItem);
                setMobilePaletteOpen(false);
                setMobileInspectorOpen(true);
                requestAnimationFrame(() =>
                  document.querySelector("[data-slot='canvas-field-card']:last-of-type")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  })
                );
              }}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile Property Inspector Sheet */}
      <Sheet open={mobileInspectorOpen} onOpenChange={setMobileInspectorOpen}>
        <SheetContent side="bottom" showCloseButton className="mobile-sheet-height bg-card border-t border-border text-foreground p-0 flex flex-col">
          <SheetHeader className="p-4 border-b border-border text-left">
            <SheetTitle className="flex items-center gap-2 text-foreground text-base">
              <Sliders className="size-4 text-muted-foreground" />
              <span>{selectedField ? `Edit "${selectedField.label}"` : "Form Settings"}</span>
            </SheetTitle>
          </SheetHeader>
          <div className="mobile-property-inspector flex-1 overflow-y-auto overscroll-contain">
            <PropertyInspector
              selectedField={selectedField}
              allFields={localFields}
              formTitle={formTitle}
              formDescription={formDescription}
              presentationMode={form?.presentationMode}
              formTheme={form?.theme as FormThemeConfig | null | undefined}
              saveStatus={saveStatus}
              onUpdateField={handleUpdateField}
              onDeleteField={handleDeleteField}
              onUpdateFormInfo={handleUpdateFormInfo}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Modals */}
      {shareOpen && (
        <ShareModal
          open={shareOpen}
          onOpenChange={setShareOpen}
          formId={formId}
          formTitle={form?.title}
          publicUrl={publicUrl}
        />
      )}

      {/* Keyboard Shortcuts Help Dialog */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="bg-card border-border text-foreground backdrop-blur-2xl rounded-lg max-w-sm p-5 shadow-md">
          <DialogHeader className="space-y-1 text-left pb-2 border-b border-border">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border bg-secondary text-[10px] font-mono text-muted-foreground w-fit">
              <Keyboard className="size-3 text-muted-foreground" />
              <span>Shortcuts Reference</span>
            </div>
            <DialogTitle className="text-base font-bold tracking-tight text-foreground pt-1">
              Keyboard Shortcuts
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Power-user keys for faster form building.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 pt-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-border">
              <span className="text-muted-foreground">Open shortcuts reference</span>
              <kbd className="px-2 py-0.5 rounded bg-card border border-border text-[11px] font-mono text-foreground">?</kbd>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-border">
              <span className="text-muted-foreground">Deselect active field</span>
              <kbd className="px-2 py-0.5 rounded bg-card border border-border text-[11px] font-mono text-foreground">Esc</kbd>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-border">
              <span className="text-muted-foreground">Delete selected field</span>
              <kbd className="px-2 py-0.5 rounded bg-card border border-border text-[11px] font-mono text-foreground">Del / Backspace</kbd>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-muted-foreground">Force sync & save</span>
              <kbd className="px-2 py-0.5 rounded bg-card border border-border text-[11px] font-mono text-foreground">Ctrl / ⌘ + S</kbd>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Assistant Sheet */}
      <FormAiEditorSheet
        open={aiEditorOpen}
        onOpenChange={setAiEditorOpen}
        formId={formId}
        formTitle={formTitle || form?.title || "Form"}
      />
    </div>
  );
}
