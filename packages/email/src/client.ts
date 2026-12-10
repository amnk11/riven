import { Resend } from "resend";
import { env, isEmailConfigured } from "../env";

export const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

export function getFromAddress(): string | null {
  const raw = env.EMAIL_FROM;
  if (!raw) return null;
  const trimmed = raw.trim();

  // Auto-fix missing closing '>' for Name <email@domain.com format
  if (trimmed.includes("<") && !trimmed.endsWith(">")) {
    return `${trimmed}>`;
  }

  return trimmed;
}

export { isEmailConfigured };