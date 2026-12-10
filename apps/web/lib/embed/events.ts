import { EmbedEventType, RivenEmbedMessage } from "./types";

/**
 * Safely dispatches cross-origin postMessage events to the parent window when embedded in an iframe.
 */
export function sendEmbedEvent<T = unknown>(
  type: EmbedEventType,
  payload?: T,
  formId?: string,
  targetOrigin: string = "*"
) {
  if (typeof window === "undefined" || window.parent === window) {
    // Not running inside an iframe
    return;
  }

  const message: RivenEmbedMessage<T> = {
    type,
    payload,
    formId,
    ...(type === "RIVEN_RESIZE" && typeof payload === "object" && payload !== null && "height" in payload
      ? { height: (payload as { height: number }).height }
      : {}),
  };

  try {
    window.parent.postMessage(message, targetOrigin);
  } catch (err) {
    console.error("[Riven Embed] Failed to send postMessage to parent frame:", err);
  }
}
