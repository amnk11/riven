import { db, eq, and, max, asc, sql } from "@repo/database";
import { formFieldTable } from "@repo/database/models/form-field";
import { formsTable } from "@repo/database/models/form";
import {
  type CreateFieldInputType,
  createFieldInput,
  type UpdateFieldInputType,
  updateFieldInput,
  type DeleteFieldInputType,
  deleteFieldInput,
  type GetFieldsInputType,
  getFieldsInput,
  type ReorderFieldsInputType,
  reorderFieldsInput,
} from "./model";
import { detectCircularDependency, type VisibilityRule } from "./evaluator";

function toLabelKey(label: string): string {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

class FormFieldService {
  private async verifyFormOwnership(formId: string, userId: string): Promise<void> {
    const form = await db
      .select({ id: formsTable.id })
      .from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId)));

    if (!form || form.length === 0) {
      throw new Error(`Form not found or access denied`);
    }
  }

  public async createField(payload: CreateFieldInputType) {
    const { label, type, formId, userId, description, placeholder, options, logicRules, visibilityRules, visibilityLogicOperator, isRequired } =
      await createFieldInput.parseAsync(payload);

    return db.transaction(async tx => {
    const [owned] = await tx.select({id: formsTable.id}).from(formsTable).where(and(eq(formsTable.id,formId),eq(formsTable.createdBy,userId))).for("update");
    if (!owned) throw new Error("Form unavailable");
    const baseKey = toLabelKey(label).slice(0, 95);
    const labelKey = `${baseKey}_${Math.random().toString(36).substring(2, 6)}`;
    const [row] = await tx.select({last:max(formFieldTable.index)}).from(formFieldTable).where(eq(formFieldTable.formId,formId));
    const index = (Number(row?.last ?? 0)+1).toFixed(2);

    const result = await tx
      .insert(formFieldTable)
      .values({
        label,
        labelKey,
        type,
        formId,
        description,
        placeholder,
        options,
        logicRules,
        visibilityRules: (visibilityRules as any) ?? null,
        visibilityLogicOperator: visibilityLogicOperator ?? "AND",
        isRequired,
        index,
      })
      .returning({ id: formFieldTable.id });

    if (!result || result.length === 0 || !result[0]?.id)
      throw new Error(`Something went wrong while creating the field`);

    return { id: result[0].id, labelKey, index };
    });
  }

  public async updateField(payload: UpdateFieldInputType) {
    const { fieldId, userId, ...updates } = await updateFieldInput.parseAsync(payload);

    // Fetch target field to verify form ID and index
    const existing = await db
      .select({
        id: formFieldTable.id,
        formId: formFieldTable.formId,
        index: formFieldTable.index,
      })
      .from(formFieldTable)
      .where(eq(formFieldTable.id, fieldId));

    const formId = existing[0]?.formId;
    if (!existing || existing.length === 0 || !existing[0] || !formId) {
      throw new Error(`Field with ID ${fieldId} does not exist`);
    }

    const currentField = existing[0];
    await this.verifyFormOwnership(formId, userId);

    // Validate visibility rules if updating them
    if ("visibilityRules" in updates && updates.visibilityRules && updates.visibilityRules.length > 0) {
      // Fetch all fields in the form to validate index sequence & cycle prevention
      const allFields = await db
        .select({
          id: formFieldTable.id,
          labelKey: formFieldTable.labelKey,
          index: formFieldTable.index,
          visibilityRules: formFieldTable.visibilityRules,
          visibilityLogicOperator: formFieldTable.visibilityLogicOperator,
        })
        .from(formFieldTable)
        .where(eq(formFieldTable.formId, formId))
        .orderBy(asc(formFieldTable.index));

      const targetIndexNum = parseFloat(currentField.index);
      const fieldsById = new Map(allFields.map((f) => [f.id, f]));

      for (const rule of updates.visibilityRules) {
        if (!rule.sourceFieldId) continue;
        const src = fieldsById.get(rule.sourceFieldId);
        if (src) {
          const srcIndexNum = parseFloat(src.index);
          if (srcIndexNum >= targetIndexNum) {
            throw new Error("Visibility rule source question must appear before the current question.");
          }
        }
      }

      // Check circular dependency
      const cycleResult = detectCircularDependency(
        allFields as any,
        fieldId,
        updates.visibilityRules as VisibilityRule[]
      );

      if (cycleResult.hasCycle) {
        throw new Error("Circular visibility dependency detected: rule configuration creates a loop between questions.");
      }
    }

    const patch: Partial<typeof formFieldTable.$inferInsert> = {};
    if (updates.label !== undefined) patch.label = updates.label;
    if (updates.type !== undefined) patch.type = updates.type;
    if ("description" in updates) patch.description = updates.description ?? null;
    if ("placeholder" in updates) patch.placeholder = updates.placeholder ?? null;
    if ("options" in updates) patch.options = updates.options ?? null;
    if ("logicRules" in updates) patch.logicRules = updates.logicRules ?? null;
    if ("visibilityRules" in updates) patch.visibilityRules = (updates.visibilityRules as any) ?? null;
    if ("visibilityLogicOperator" in updates) patch.visibilityLogicOperator = updates.visibilityLogicOperator ?? "AND";
    if (updates.isRequired !== undefined) patch.isRequired = updates.isRequired;
    if (updates.index !== undefined) patch.index = updates.index;

    if (Object.keys(patch).length === 0) throw new Error(`No fields provided to update`);

    const result = await db
      .update(formFieldTable)
      .set(patch)
      .where(eq(formFieldTable.id, fieldId))
      .returning({ id: formFieldTable.id });

    if (!result || result.length === 0) throw new Error(`Field with ID ${fieldId} does not exist`);

    return { id: result[0]!.id };
  }

  public async reorderFields(payload: ReorderFieldsInputType) {
    const { formId, userId, fieldId, newIndex, orderedFieldIds } =
      await reorderFieldsInput.parseAsync(payload);

    return db.transaction(async tx => {
    const [owned] = await tx.select({ id: formsTable.id }).from(formsTable)
      .where(and(eq(formsTable.id, formId), eq(formsTable.createdBy, userId))).for("update");
    if (!owned) throw new Error("Form unavailable");

    const allFields = await tx
      .select({
        id: formFieldTable.id,
        index: formFieldTable.index,
      })
      .from(formFieldTable)
      .where(eq(formFieldTable.formId, formId))
      .orderBy(asc(formFieldTable.index));

    const targetField = allFields.find((f) => f.id === fieldId);
    if (!targetField) {
      throw new Error(`Field with ID ${fieldId} does not exist in form ${formId}`);
    }

    const formattedIndex = parseFloat(newIndex).toFixed(2);
    const formattedIndexNum = parseFloat(formattedIndex);

    // Check for potential collision with existing field indexes
    const existingIndexes = allFields
      .filter((f) => f.id !== fieldId)
      .map((f) => parseFloat(f.index));

    const hasCollision = existingIndexes.some(
      (idx) => Math.abs(idx - formattedIndexNum) < 0.005
    );

    if (!hasCollision) {
      await tx.update(formFieldTable).set({index: formattedIndex}).where(eq(formFieldTable.id, fieldId));
      return { success: true, updatedFields: [{id: fieldId, index: formattedIndex}] };

    }

    // Fallback: Full safe re-index of all fields (1.00, 2.00, 3.00, ...)
    let reorderedList: typeof allFields = [];

    if (orderedFieldIds && orderedFieldIds.length === allFields.length && new Set(orderedFieldIds).size === allFields.length) {
      const fieldMap = new Map(allFields.map((f) => [f.id, f]));
      reorderedList = orderedFieldIds
        .map((id) => fieldMap.get(id))
        .filter(Boolean) as typeof allFields;
    }

    if (reorderedList.length !== allFields.length) {
      const otherFields = allFields.filter((f) => f.id !== fieldId);
      const movesEarlier = Number(targetField.index) > formattedIndexNum;
      let insertIdx = otherFields.findIndex(field => {
        const position = Number(field.index);
        return movesEarlier ? position >= formattedIndexNum : position > formattedIndexNum;
      });
      if (insertIdx === -1) insertIdx = otherFields.length;
      otherFields.splice(insertIdx, 0, targetField);
      reorderedList = otherFields;
    }

    const temporaryBase = Math.min(0, ...allFields.map(field => Number(field.index))) - allFields.length - 1;
    // Prevent unique constraint collisions using temporary negative indexes, then final indexes
      // Step 1: Set all to negative temps in one SQL statement using VALUES unnest
      await tx.execute(sql`
        UPDATE form_fields SET index = v.tmp_idx
        FROM (VALUES ${sql.join(reorderedList.map((f, i) => sql`(${f.id}::uuid, ${(temporaryBase+i).toFixed(2)}::numeric)`), sql`, `)}) AS v(id, tmp_idx)
        WHERE form_fields.id = v.id
      `);

      // Step 2: Set all to final indexes in one SQL statement
      await tx.execute(sql`
        UPDATE form_fields SET index = v.final_idx
        FROM (VALUES ${sql.join(reorderedList.map((f, i) => sql`(${f.id}::uuid, ${(i+1).toFixed(2)}::numeric)`), sql`, `)}) AS v(id, final_idx)
        WHERE form_fields.id = v.id
      `);

    const updatedFields = reorderedList.map((f, i) => ({
      id: f.id,
      index: (i + 1).toFixed(2)
    }));

    return {
      success: true,
      updatedFields,
    };
    });
  }

  public async getFields(payload: GetFieldsInputType) {
    const { formId, userId } = await getFieldsInput.parseAsync(payload);

    await this.verifyFormOwnership(formId, userId);

    return db
      .select({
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
      })
      .from(formFieldTable)
      .where(eq(formFieldTable.formId, formId))
      .orderBy(asc(formFieldTable.index));
  }

  public async deleteField(payload: DeleteFieldInputType) {
    const { fieldId, userId } = await deleteFieldInput.parseAsync(payload);

    const existing = await db
      .select({
        id: formFieldTable.id,
        formId: formFieldTable.formId,
      })
      .from(formFieldTable)
      .where(eq(formFieldTable.id, fieldId));

    const formId = existing[0]?.formId;
    if (!existing || existing.length === 0 || !existing[0] || !formId) {
      throw new Error(`Field with ID ${fieldId} does not exist`);
    }

    await this.verifyFormOwnership(formId, userId);

    const result = await db
      .delete(formFieldTable)
      .where(eq(formFieldTable.id, fieldId))
      .returning({ id: formFieldTable.id });

    if (!result || result.length === 0) throw new Error(`Field with ID ${fieldId} does not exist`);

    return { id: result[0]!.id };
  }
}

export * from "./evaluator";
export default FormFieldService;
