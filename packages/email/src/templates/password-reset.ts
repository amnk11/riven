import { emailLayout, escapeHtml } from "./utils"; // Ya tera jo base layout helper ho

type PasswordResetProps = {
  resetLink: string;
};

export function renderPasswordResetEmail({ resetLink }: PasswordResetProps): string {
  const body = `
    <p style="color:#374151;font-size:14px;line-height:24px;">
      You requested a password reset. Click the button below to set a new password.
    </p>
    <div style="margin:24px 0;">
      <a href="${escapeHtml(resetLink)}" 
         style="background-color:#2563eb;color:#ffffff;padding:12px 20px;border-radius:6px;font-weight:600;text-decoration:none;display:inline-block;">
        Reset Password
      </a>
    </div>
    <p style="color:#6b7280;font-size:12px;line-height:20px;">
      If you didn't request this, you can safely ignore this email.
    </p>
  `;

  return emailLayout("Reset Your Password", body);
}
