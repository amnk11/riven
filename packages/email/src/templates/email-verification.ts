import { emailLayout } from "./utils";

interface VerificationEmailProps {
  name?: string;
  verificationUrl: string;
}

export function renderVerificationEmail({
  name,
  verificationUrl,
}: VerificationEmailProps): string {
  const greeting = name ? `Hi ${name},` : "Hello,";

  const body = `
    <div style="text-align: center; margin-bottom: 24px;">
      <!-- Email Badge Icon -->
      <div style="display: inline-block; width: 48px; height: 48px; background-color: #e0e7ff; border-radius: 50%; text-align: center; line-height: 48px; margin-bottom: 12px;">
        <span style="color: #4f46e5; font-size: 22px;">✉️</span>
      </div>
      <h2 style="margin: 0; color: #111827; font-size: 20px; font-weight: 600;">Verify Your Email Address</h2>
    </div>

    <p style="color: #4b5563; font-size: 15px; line-height: 24px; margin-bottom: 16px;">
      ${greeting}
    </p>

    <p style="color: #4b5563; font-size: 15px; line-height: 24px; margin-bottom: 24px;">
      Thanks for signing up! Please confirm your email address by clicking the button below to complete your account setup.
    </p>

    <!-- Primary Action Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${verificationUrl}" target="_blank" style="background-color: #111827; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: 500; text-decoration: none; display: inline-block;">
        Verify Email Address
      </a>
    </div>

    <!-- Security / Fallback Box -->
    <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px 16px; margin: 24px 0;">
      <p style="margin: 0 0 8px 0; color: #374151; font-size: 12px; line-height: 18px;">
        <strong>Button not working?</strong> Copy and paste this link into your browser:
      </p>
      <p style="margin: 0; word-break: break-all; font-size: 12px; line-height: 18px;">
        <a href="${verificationUrl}" style="color: #4f46e5; text-decoration: underline;">${verificationUrl}</a>
      </p>
    </div>

    <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 24px 0;" />

    <p style="color: #9ca3af; font-size: 12px; line-height: 18px; margin: 0; text-align: center;">
      If you didn't create an account, you can safely ignore this email.
    </p>
  `;

  return emailLayout("Verify Your Email Address", body);
}