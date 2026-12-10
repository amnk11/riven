import React from "react";
import {
  Type,
  AlignLeft,
  Mail,
  Hash,
  Phone,
  Link2,
  ListFilter,
  CheckSquare,
  Square,
  Star,
  Calendar,
  Clock,
  UploadCloud,
  ToggleLeft,
  KeyRound,
} from "lucide-react";

export type FieldType =
  | "SHORT_TEXT"
  | "LONG_TEXT"
  | "EMAIL"
  | "NUMBER"
  | "PHONE"
  | "URL"
  | "SINGLE_SELECT"
  | "MULTI_SELECT"
  | "CHECKBOX"
  | "RATING"
  | "DATE"
  | "TIME"
  | "FILE_UPLOAD"
  | "YES_NO"
  | "PASSWORD"
  | "TEXT";

export type CatalogCategory = "basic" | "inputs" | "selection" | "advanced";

export interface CatalogFieldItem {
  type: FieldType;
  label: string;
  category: CatalogCategory;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultValues: {
    label: string;
    description?: string;
    placeholder?: string;
    options?: string[];
    isRequired?: boolean;
  };
}

export const FIELD_CATALOG: CatalogFieldItem[] = [
  {
    type: "SHORT_TEXT",
    label: "Short Text",
    category: "basic",
    description: "Single-line text input for short answers",
    icon: Type,
    defaultValues: {
      label: "Short Text Field",
      placeholder: "e.g. Aman Kr",
    },
  },
  {
    type: "LONG_TEXT",
    label: "Long Text",
    category: "basic",
    description: "Multi-line textarea for detailed responses",
    icon: AlignLeft,
    defaultValues: {
      label: "Long Text Field",
      placeholder: "Enter detailed response...",
    },
  },
  {
    type: "EMAIL",
    label: "Email Address",
    category: "inputs",
    description: "Validated email input field",
    icon: Mail,
    defaultValues: {
      label: "Email Address",
      placeholder: "aman@example.com",
    },
  },
  {
    type: "NUMBER",
    label: "Number",
    category: "inputs",
    description: "Numeric input for quantities or values",
    icon: Hash,
    defaultValues: {
      label: "Number Field",
      placeholder: "0",
    },
  },
  {
    type: "PHONE",
    label: "Phone Number",
    category: "inputs",
    description: "Formatted telephone number input",
    icon: Phone,
    defaultValues: {
      label: "Phone Number",
      placeholder: "+91 98765 43210",
    },
  },
  {
    type: "URL",
    label: "Website URL",
    category: "inputs",
    description: "Web address link input",
    icon: Link2,
    defaultValues: {
      label: "Website URL",
      placeholder: "https://example.com",
    },
  },
  {
    type: "SINGLE_SELECT",
    label: "Single Select",
    category: "selection",
    description: "Dropdown menu with one selectable choice",
    icon: ListFilter,
    defaultValues: {
      label: "Single Choice",
      placeholder: "Select an option",
      options: ["Option 1", "Option 2", "Option 3"],
    },
  },
  {
    type: "MULTI_SELECT",
    label: "Multi Select",
    category: "selection",
    description: "Checkbox list allowing multiple selections",
    icon: CheckSquare,
    defaultValues: {
      label: "Multiple Choices",
      options: ["Choice A", "Choice B", "Choice C"],
    },
  },
  {
    type: "CHECKBOX",
    label: "Checkbox Toggle",
    category: "selection",
    description: "Single boolean confirmation check",
    icon: Square,
    defaultValues: {
      label: "I agree to the terms and conditions",
    },
  },
  {
    type: "YES_NO",
    label: "Yes / No Radio",
    category: "selection",
    description: "Binary radio buttons for simple decision",
    icon: ToggleLeft,
    defaultValues: {
      label: "Would you recommend us?",
    },
  },
  {
    type: "RATING",
    label: "Star Rating",
    category: "advanced",
    description: "Interactive 1 to 5 star rating scale",
    icon: Star,
    defaultValues: {
      label: "Overall Rating",
    },
  },
  {
    type: "DATE",
    label: "Date Picker",
    category: "advanced",
    description: "Calendar date selector",
    icon: Calendar,
    defaultValues: {
      label: "Select Date",
    },
  },
  {
    type: "TIME",
    label: "Time Selector",
    category: "advanced",
    description: "Clock time selector",
    icon: Clock,
    defaultValues: {
      label: "Select Time",
    },
  },
  {
    type: "FILE_UPLOAD",
    label: "File Upload",
    category: "advanced",
    description: "Attachment upload dropzone",
    icon: UploadCloud,
    defaultValues: {
      label: "Upload Document",
      placeholder: "Choose a file to upload",
    },
  },
  {
    type: "PASSWORD",
    label: "Password Input",
    category: "inputs",
    description: "Obfuscated password text input",
    icon: KeyRound,
    defaultValues: {
      label: "Password",
      placeholder: "••••••••",
    },
  },
];

export const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  basic: "Basic Fields",
  inputs: "Input Fields",
  selection: "Selection & Choice",
  advanced: "Advanced Controls",
};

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

export interface FieldRowData {
  id: string;
  label: string;
  labelKey: string;
  type: FieldType;
  description?: string | null;
  placeholder?: string | null;
  options?: string[] | null;
  isRequired: boolean;
  index: string;
  logicRules?: Array<{ condition: string; value: string; targetFieldId: string }> | null;
  visibilityRules?: VisibilityRule[] | null;
  visibilityLogicOperator?: VisibilityLogicOperator | null;
}
