import { emailLayout } from "./utils"; // Tera jo common layout helper ho

export function renderPasswordResetSuccessEmail(): string {
  const body = `
    <div style="text-align: center; margin-bottom: 24px;">
      <!-- Success Icon Badge -->
      <div style="display: inline-block; width: 48px; height: 48px; background-color: #d1fae5; border-radius: 50%; text-align: center; line-height: 48px; margin-bottom: 12px;">
        <span style="color: #059669; font-size: 24px; font-weight: bold;">✓</span>
      </div>
      <h2 style="margin: 0; color: #111827; font-size: 20px; font-weight: 600;">Password Changed Successfully</h2>
    </div>

    <p style="color: #4b5563; font-size: 15px; line-height: 24px; margin-bottom: 20px;">
      Your password for your account was recently changed. If you performed this action, no further action is required from your side.
    </p>

    <!-- Security Alert Box -->
    <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-left: 4px solid #ef4444; border-radius: 6px; padding: 14px 16px; margin: 24px 0;">
      <p style="margin: 0; color: #374151; font-size: 13px; line-height: 20px;">
        <strong style="color: #dc2626;">Didn't request this change?</strong><br />
        If you didn't change your password, someone else might have accessed your account. Please reset your password immediately or contact our support team.
      </p>
    </div>

    <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 24px 0;" />

    <p style="color: #9ca3af; font-size: 12px; line-height: 18px; margin: 0; text-align: center;">
      This is an automated security notice. Please do not reply directly to this email.
    </p>
  `;

  return emailLayout("Your Password Was Reset", body);
}
