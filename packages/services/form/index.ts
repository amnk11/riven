import { createHash } from "node:crypto";
import { db, eq, and, asc, count, type SQL } from "@repo/database";
import { formsTable } from "@repo/database/models/form";
import { formFieldTable } from "@repo/database/models/form-field";
import { formSubmissionTable } from "@repo/database/models/form-submission";
import {
  type CreateFormInputType,
  createFormInput,
  type ListFormsByUserIdInputType,
  listFormsByUserIdInput,
  type GetFormByIdInputType,
  getFormByIdInput,
  type GetOwnerFormByIdInputType,
  getOwnerFormByIdInput,
  type TogglePublishFormInputType,
  togglePublishFormInput,
  type DeleteFormInputType,
  deleteFormInput,
  type UpdateFormInputType,
  updateFormInput,
} from "./model";

class FormService {
  public async createForm(payload: CreateFormInputType) {
    const { title, description, createdBy, presentationMode, theme, initialFields, requestId } = await createFormInput.parseAsync(payload);

    return await db.transaction(async (tx) => {
      // Namespace the retry key by owner. The primary key serializes concurrent retries.
      const digest = requestId ? createHash("sha256").update(JSON.stringify([createdBy, requestId])).digest("hex") : undefined;
      const id = digest ? [digest.slice(0, 8), digest.slice(8, 12), "4" + digest.slice(13, 16), "8" + digest.slice(17, 20), digest.slice(20, 32)].join("-") : undefined;
      const result = await tx.insert(formsTable).values({
        id,
        title,
        description,
        createdBy,
        isPublished: false,
        presentationMode: presentationMode || "classic",
        theme: theme || null,
      }).onConflictDoNothing({ target: formsTable.id }).returning({
        id: formsTable.id,
      });

      if (id && result.length === 0) {
        const [existing] = await tx.select({ id: formsTable.id }).from(formsTable)
          .where(and(eq(formsTable.id, id), eq(formsTable.createdBy, createdBy)));
        if (existing) return existing;
      }
      if (!result || result.length === 0 || !result[0]?.id)
        throw new Error(`Something went wrong while creating the form`);

      const formId = result[0].id;

      // Seed initial fields from template if provided
      if (initialFields && initialFields.length > 0) {
        const fieldRows = initialFields.map((field, i) => {
          const indexStr = (i + 1).toFixed(2);
          const baseKey = field.label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").slice(0, 40);
          const labelKey = `${baseKey}_${Math.random().toString(36).substring(2, 6)}`;
          return {
            formId,
            label: field.label,
            labelKey,
            type: field.type as any,
            description: field.description || null,
            placeholder: field.placeholder || null,
            options: field.options || null,
            isRequired: field.isRequired ?? false,
            index: indexStr,
            visibilityRules: null,
            visibilityLogicOperator: field.visibilityLogicOperator || "AND",
          };
        });

        const insertedFields = await tx.insert(formFieldTable).values(fieldRows).returning({
          id: formFieldTable.id,
          labelKey: formFieldTable.labelKey,
          label: formFieldTable.label,
        });

        const fieldsWithRules = initialFields
          .map((field, i) => ({ field, inserted: insertedFields[i]! }))
          .filter(({ field }) => field.visibilityRules && field.visibilityRules.length > 0);

        for (const { field, inserted } of fieldsWithRules) {
          const resolvedRules = field.visibilityRules!.map((rule: any) => {
            const targetRef = (rule.sourceFieldId || rule.sourceFieldKey || "").toString().trim().toLowerCase();
            const matched = insertedFields.find(
              (f) =>
                f.id.toLowerCase() === targetRef ||
                f.labelKey.toLowerCase() === targetRef ||
                f.label.toLowerCase() === targetRef
            );
            return {
              id: rule.id || undefined,
              sourceFieldId: matched ? matched.id : (rule.sourceFieldId || rule.sourceFieldKey),
              operator: rule.operator || "EQUALS",
              value: rule.value !== undefined && rule.value !== null ? String(rule.value) : "",
            };
          });

          await tx
            .update(formFieldTable)
            .set({
              visibilityRules: resolvedRules,
              visibilityLogicOperator: field.visibilityLogicOperator || "AND",
            })
            .where(eq(formFieldTable.id, inserted.id));
        }
      }

      return { id: formId };
    });
  }

  public async listFormsByUserId(payload: ListFormsByUserIdInputType) {
    const { userId } = await listFormsByUserIdInput.parseAsync(payload);

    const forms = await db
      .select({
        id: formsTable.id,
        title: formsTable.title,
        description: formsTable.description,
        isPublished: formsTable.isPublished,
        presentationMode: formsTable.presentationMode,
        theme: formsTable.theme,
        createdAt: formsTable.createdAt,
        updatedAt: formsTable.updatedAt,
        submissionCount: count(formSubmissionTable.id),
      })
      .from(formsTable)
      .leftJoin(formSubmissionTable, eq(formSubmissionTable.formId, formsTable.id))
      .where(eq(formsTable.createdBy, userId))
      .groupBy(formsTable.id);

    return forms.map((f) => ({
      ...f,
      submissionCount: Number(f.submissionCount || 0),
      createdAt: f.createdAt ? new Date(f.createdAt) : null,
      updatedAt: f.updatedAt ? new Date(f.updatedAt) : null,
    }));
  }

  private async fetchFormWithFields(whereClause: SQL) {
    const rows = await db
      .select({
        id: formsTable.id,
        title: formsTable.title,
        description: formsTable.description,
        isPublished: formsTable.isPublished,
        presentationMode: formsTable.presentationMode,
        theme: formsTable.theme,
        visualFlow: formsTable.visualFlow,
        createdBy: formsTable.createdBy,
        createdAt: formsTable.createdAt,
        updatedAt: formsTable.updatedAt,
        field: {
          id: formFieldTable.id,
          label: formFieldTable.label,
          labelKey: formFieldTable.labelKey,
          type: formFieldTable.type,
          description: formFieldTable.description,
          placeholder: formFieldTable.placeholder,
          options: formFieldTable.options,
          logicRules: formFieldTable.logicRules,
          visibilityRules: formFieldTable.visibilityRules,
          visibilityLogicOperator: formFieldTable.visibilityLogicOperator,
          isRequired: formFieldTable.isRequired,
          index: formFieldTable.index,
        },
      })
      .from(formsTable)
      .leftJoin(formFieldTable, eq(formFieldTable.formId, formsTable.id))
      .where(whereClause)
      .orderBy(asc(formFieldTable.index));

    if (rows.length === 0) return null;

    const first = rows[0]!;
    const fields = rows
      .filter((r): r is typeof r & { field: NonNullable<(typeof rows)[number]["field"]> } => Boolean(r.field && r.field.id))
      .map((r) => ({
        id: r.field.id,
        label: r.field.label,
        labelKey: r.field.labelKey,
        type: r.field.type,
        description: r.field.description ?? null,
        placeholder: r.field.placeholder ?? null,
        options: (r.field.options as string[] | null) ?? null,
        logicRules: (r.field.logicRules as Array<{ condition: string; value: string; targetFieldId: string }> | null) ?? null,
        visibilityRules: r.field.visibilityRules,
        visibilityLogicOperator: r.field.visibilityLogicOperator,
        isRequired: r.field.isRequired ?? false,
        index: String(r.field.index),
      }));

    return {
      id: first.id,
      title: first.title,
      description: first.description ?? null,
      isPublished: first.isPublished ?? false,
      presentationMode: first.presentationMode ?? "classic",
      theme: (first.theme as Record<string, unknown> | null) ?? null,
      visualFlow: first.visualFlow ?? null,
      createdBy: first.createdBy,
      createdAt: first.createdAt ? new Date(first.createdAt) : null,
      updatedAt: first.updatedAt ? new Date(first.updatedAt) : null,
      fields,
    };
  }

  public async getPublicFormById(payload: GetFormByIdInputType) {
    const { formId } = await getFormByIdInput.parseAsync(payload);
    return this.fetchFormWithFields(and(eq(formsTable.id, formId), eq(formsTable.isPublished, true))!);
  }

  public async getOwnerFormById(payload: GetOwnerFormByIdInputType) {
    const { formId, userId } = await getOwnerFormByIdInput.parseAsync(payload);
    return this.fetchFormWithFields(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId))!);
  }

  public async getFormById(payload: GetFormByIdInputType) {
    const { formId } = await getFormByIdInput.parseAsync(payload);
    return this.fetchFormWithFields(eq(formsTable.id, formId));
  }

  public async togglePublishForm(payload: TogglePublishFormInputType) {
    const { formId, userId, isPublished } = await togglePublishFormInput.parseAsync(payload);

    const result = await db
      .update(formsTable)
      .set({ isPublished })
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))
      .returning({ id: formsTable.id, isPublished: formsTable.isPublished });

    if (!result || result.length === 0) {
      throw new Error(`Form with ID ${formId} not found or access denied`);
    }

    return { id: result[0]!.id, isPublished: result[0]!.isPublished };
  }

  public async updateForm(payload: UpdateFormInputType) {
    const { formId, userId, title, description, presentationMode, theme, visualFlow } = await updateFormInput.parseAsync(payload);

    const updates: Partial<{ title: string; description: string | null; presentationMode: string; theme: any; visualFlow: any }> = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (presentationMode !== undefined) updates.presentationMode = presentationMode;
    if (theme !== undefined) updates.theme = theme;
    if (visualFlow !== undefined) updates.visualFlow = visualFlow;

    const result = await db
      .update(formsTable)
      .set(updates)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))
      .returning({
        id: formsTable.id,
        title: formsTable.title,
        description: formsTable.description,
        presentationMode: formsTable.presentationMode,
        theme: formsTable.theme,
        visualFlow: formsTable.visualFlow,
      });

    if (!result || result.length === 0) {
      throw new Error(`Form with ID ${formId} not found or access denied`);
    }

    return result[0]!;
  }

  public async deleteForm(payload: DeleteFormInputType) {
    const { formId, userId } = await deleteFormInput.parseAsync(payload);

    // Verify ownership first
    const existing = await db
      .select({ id: formsTable.id })
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)));

    if (!existing || existing.length === 0) {
      throw new Error(`Form with ID ${formId} not found or access denied`);
    }

    const result = await db
      .delete(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)))
      .returning({ id: formsTable.id });

    if (!result || result.length === 0) {
      throw new Error(`Form with ID ${formId} not found or access denied`);
    }

    return { id: result[0]!.id };
  }
}

export default FormService;

