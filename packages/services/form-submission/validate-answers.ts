import { z } from "zod";
import type { formFieldTable } from "@repo/database/models/form-field";
import { evaluateFormVisibility } from "../form-field/evaluator";

type Field = typeof formFieldTable.$inferSelect;
type Answer = { formFieldId: string; value: string };

export function validateAnswers(fields: Field[], answers: Answer[], conversational: boolean) {
  const byId = new Map(fields.map(field => [field.id, field]));
  const decoded: Record<string, string | string[]> = {};
  for (const { formFieldId: id, value } of answers) {
    const field = byId.get(id);
    if (!field || id in decoded) throw new Error("Unknown or duplicate question");
    let parsed: string | string[] = value;
    if (field.type === "MULTI_SELECT") {
      parsed = z.array(z.string()).parse(JSON.parse(value));
      if (parsed.some(option => !field.options?.includes(option))) throw new Error("Invalid selection");
    }
    const valid = (() => {
      switch (field.type) {
        case "SINGLE_SELECT": return field.options?.includes(value);
        case "EMAIL": return z.email().safeParse(value).success;
        case "URL": return /^https?:\/\//i.test(value) && URL.canParse(value);
        case "NUMBER": return !!value.trim() && Number.isFinite(Number(value));
        case "DATE": return z.iso.date().safeParse(value).success;
        case "TIME": return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);
        case "CHECKBOX": return value === "true" || (!field.isRequired && value === "false");
        case "YES_NO": return ["Yes","No"].includes(value);
        case "RATING": return /^[1-5]$/.test(value);
        default: return true;
      }
    })();
    if (!valid) throw new Error("Invalid answer for " + field.label);
    decoded[id] = parsed;
  }
  const visibility = evaluateFormVisibility(fields, decoded);
  const visible = fields.filter(field => visibility[field.id] !== false);
  const visited = new Set<string>();
  for (let i = 0; i < visible.length;) {
    const field = visible[i]!;
    if (visited.has(field.id)) throw new Error("Form navigation contains a cycle");
    visited.add(field.id);
    const answer = decoded[field.id];
    if (field.isRequired && (answer === undefined || (typeof answer === "string" ? !answer.trim() : answer.length === 0)))
      throw new Error("Answer required for " + field.label);
    const rule = conversational && field.logicRules?.find(rule =>
      rule.condition === "equals" ? String(answer) === rule.value :
      rule.condition === "notEquals" && String(answer) !== rule.value);
    const next = rule ? visible.findIndex(f => f.id === rule.targetFieldId) : -1;
    i = next < 0 ? i + 1 : next;
  }
  if (answers.some(answer => !visited.has(answer.formFieldId))) throw new Error("Answer to unavailable question");
  // Password controls confirm input locally. Never retain or forward their contents.
  return answers.filter(answer => byId.get(answer.formFieldId)?.type !== "PASSWORD");
}
