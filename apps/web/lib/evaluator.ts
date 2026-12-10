export type VisibilityOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "does_not_contain"
  | "greater_than"
  | "greater_than_or_equal"
  | "less_than"
  | "less_than_or_equal"
  | "is_empty"
  | "is_not_empty";

export type VisibilityLogicOperator = "AND" | "OR";

export interface VisibilityRule {
  id?: string;
  sourceFieldId: string;
  operator: VisibilityOperator | string;
  value?: string | null;
}

export interface EvaluatorField {
  id: string;
  labelKey: string;
  index?: string;
  visibilityRules?: VisibilityRule[] | null;
  visibilityLogicOperator?: VisibilityLogicOperator | string | null;
}

function normalizeOperator(op: string): string {
  const s = (op || "equals").toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (s === "not_equals" || s === "notequals" || s === "not_equal") return "not_equals";
  if (s === "does_not_contain" || s === "doesnotcontain") return "does_not_contain";
  if (s === "greater_than" || s === "greaterthan" || s === "gt") return "greater_than";
  if (s === "greater_than_or_equal" || s === "greaterthanorequal" || s === "gte") return "greater_than_or_equal";
  if (s === "less_than" || s === "lessthan" || s === "lt") return "less_than";
  if (s === "less_than_or_equal" || s === "lessthanorequal" || s === "lte") return "less_than_or_equal";
  if (s === "is_empty" || s === "isempty" || s === "empty") return "is_empty";
  if (s === "is_not_empty" || s === "isnotempty" || s === "not_empty") return "is_not_empty";
  if (s === "contains") return "contains";
  return "equals";
}

function parseNumericValue(val: unknown): number {
  if (typeof val === "number") return val;
  if (val === undefined || val === null || val === "") return NaN;
  const str = String(val).trim();
  const match = str.match(/^-?\d+(\.\d+)?$/);
  return match ? parseFloat(match[0]) : NaN;
}

export function evaluateSingleVisibilityRule(
  rule: VisibilityRule,
  sourceAnswer: unknown
): boolean {
  const op = normalizeOperator(rule.operator);
  const ruleVal = rule.value !== undefined && rule.value !== null ? String(rule.value).trim().toLowerCase() : "";

  // Handle is_empty and is_not_empty first
  if (op === "is_empty") {
    if (sourceAnswer === undefined || sourceAnswer === null || sourceAnswer === "") return true;
    if (Array.isArray(sourceAnswer) && sourceAnswer.length === 0) return true;
    return false;
  }

  if (op === "is_not_empty") {
    if (sourceAnswer === undefined || sourceAnswer === null || sourceAnswer === "") return false;
    if (Array.isArray(sourceAnswer) && sourceAnswer.length === 0) return false;
    return true;
  }

  // If source answer is empty and operator is not is_empty, rule fails
  if (sourceAnswer === undefined || sourceAnswer === null || sourceAnswer === "") {
    return false;
  }

  if (Array.isArray(sourceAnswer) && sourceAnswer.length === 0) {
    return false;
  }

  const answerStr = Array.isArray(sourceAnswer)
    ? sourceAnswer.map((item) => String(item).trim().toLowerCase()).join(",")
    : String(sourceAnswer).trim().toLowerCase();

  const numAnswer = parseNumericValue(sourceAnswer);
  const numRuleVal = parseNumericValue(rule.value);

  switch (op) {
    case "equals": {
      if (Array.isArray(sourceAnswer)) {
        return sourceAnswer.some((item) => String(item).trim().toLowerCase() === ruleVal);
      }
      if (!isNaN(numAnswer) && !isNaN(numRuleVal)) {
        return numAnswer === numRuleVal;
      }
      return answerStr === ruleVal;
    }

    case "not_equals": {
      if (Array.isArray(sourceAnswer)) {
        return !sourceAnswer.some((item) => String(item).trim().toLowerCase() === ruleVal);
      }
      if (!isNaN(numAnswer) && !isNaN(numRuleVal)) {
        return numAnswer !== numRuleVal;
      }
      return answerStr !== ruleVal;
    }

    case "contains": {
      return answerStr.includes(ruleVal);
    }

    case "does_not_contain": {
      return !answerStr.includes(ruleVal);
    }

    case "greater_than": {
      if (isNaN(numAnswer) || isNaN(numRuleVal)) return false;
      return numAnswer > numRuleVal;
    }

    case "greater_than_or_equal": {
      if (isNaN(numAnswer) || isNaN(numRuleVal)) return false;
      return numAnswer >= numRuleVal;
    }

    case "less_than": {
      if (isNaN(numAnswer) || isNaN(numRuleVal)) return false;
      return numAnswer < numRuleVal;
    }

    case "less_than_or_equal": {
      if (isNaN(numAnswer) || isNaN(numRuleVal)) return false;
      return numAnswer <= numRuleVal;
    }

    default:
      return false;
  }
}

export function evaluateFormVisibility<T extends EvaluatorField>(
  fields: T[],
  formData: Record<string, unknown>
): Record<string, boolean> {
  const visibilityMap: Record<string, boolean> = {};
  const fieldsById = new Map<string, T>();
  for (const field of fields) {
    fieldsById.set(field.id, field);
  }

  const cache = new Map<string, boolean>();
  const visiting = new Set<string>();

  function isFieldVisible(fieldId: string): boolean {
    if (cache.has(fieldId)) {
      return cache.get(fieldId)!;
    }
    if (visiting.has(fieldId)) {
      // Cycle fallback: default to visible
      return true;
    }

    visiting.add(fieldId);
    const field = fieldsById.get(fieldId);

    if (!field) {
      visiting.delete(fieldId);
      cache.set(fieldId, true);
      return true;
    }

    let rawRules = field.visibilityRules;
    if (typeof rawRules === "string") {
      try {
        rawRules = JSON.parse(rawRules);
      } catch {
        rawRules = [];
      }
    }
    const rules: VisibilityRule[] = Array.isArray(rawRules) ? rawRules : [];

    if (rules.length === 0) {
      visiting.delete(fieldId);
      cache.set(fieldId, true);
      return true;
    }

    const logicOp = (field.visibilityLogicOperator || "AND").toUpperCase();
    const ruleResults: boolean[] = [];

    for (const rule of rules) {
      if (!rule.sourceFieldId) continue;
      const sourceField = fieldsById.get(rule.sourceFieldId);
      if (!sourceField) continue;

      // Cascading visibility evaluation: check if source field itself is visible
      const sourceVisible = isFieldVisible(sourceField.id);
      let sourceAnswer: unknown = undefined;

      if (sourceVisible) {
        sourceAnswer = formData[sourceField.id] ?? formData[sourceField.labelKey];
      }

      const isMatch = evaluateSingleVisibilityRule(rule, sourceAnswer);
      ruleResults.push(isMatch);
    }

    let finalVisible = true;
    if (ruleResults.length > 0) {
      if (logicOp === "OR") {
        finalVisible = ruleResults.some(Boolean);
      } else {
        finalVisible = ruleResults.every(Boolean);
      }
    }

    visiting.delete(fieldId);
    cache.set(fieldId, finalVisible);
    return finalVisible;
  }

  for (const field of fields) {
    visibilityMap[field.id] = isFieldVisible(field.id);
  }

  return visibilityMap;
}

export function detectCircularDependency<T extends EvaluatorField>(
  fields: T[],
  targetFieldId: string,
  proposedRules: VisibilityRule[]
): { hasCycle: boolean; cyclePath?: string[] } {
  const graph = new Map<string, string[]>();

  for (const field of fields) {
    const rules = field.id === targetFieldId ? proposedRules : (field.visibilityRules || []);
    const sources: string[] = [];
    for (const rule of rules) {
      if (rule.sourceFieldId && rule.sourceFieldId !== field.id) {
        sources.push(rule.sourceFieldId);
      }
    }
    graph.set(field.id, sources);
  }

  const visited = new Set<string>();
  const recStack = new Set<string>();
  const path: string[] = [];

  function dfs(nodeId: string): boolean {
    visited.add(nodeId);
    recStack.add(nodeId);
    path.push(nodeId);

    const neighbors = graph.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (recStack.has(neighbor)) {
        path.push(neighbor);
        return true;
      }
    }

    path.pop();
    recStack.delete(nodeId);
    return false;
  }

  if (graph.has(targetFieldId)) {
    if (dfs(targetFieldId)) {
      return { hasCycle: true, cyclePath: path };
    }
  }

  for (const [nodeId] of graph) {
    if (!visited.has(nodeId)) {
      if (dfs(nodeId)) {
        return { hasCycle: true, cyclePath: path };
      }
    }
  }

  return { hasCycle: false };
}
