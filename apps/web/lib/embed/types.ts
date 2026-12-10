export const EMBED_EVENTS = {
  READY: "RIVEN_READY",
  RESIZE: "RIVEN_RESIZE",
  SUBMIT: "RIVEN_SUBMIT",
  ERROR: "RIVEN_ERROR",
  PAGE_CHANGE: "RIVEN_PAGE_CHANGE",
} as const;

export type EmbedEventType = (typeof EMBED_EVENTS)[keyof typeof EMBED_EVENTS];

export interface RivenResizePayload {
  height: number;
  width?: number;
}

export interface RivenSubmitPayload {
  formId: string;
  success: boolean;
  submissionId?: string;
}

export interface RivenErrorPayload {
  formId?: string;
  message: string;
  code?: string;
}

export interface RivenPageChangePayload {
  formId: string;
  stepIndex: number;
  totalSteps: number;
  stepName?: string;
}

export interface RivenEmbedMessage<T = unknown> {
  type: EmbedEventType;
  payload?: T;
  height?: number; // Direct height field for quick SDK compatibility
  formId?: string;
}

export interface FormEmbedSettings {
  enabled: boolean;
  allowAllDomains: boolean;
  allowedDomains: string[];
  defaultHeight: number;
  theme?: "light" | "dark" | "auto";
  borderRadius?: number;
  customCss?: string;
}
