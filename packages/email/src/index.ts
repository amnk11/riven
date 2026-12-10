import { logger } from "@repo/logger";
import { getFromAddress, isEmailConfigured, resend } from "./client";
import { renderSubmissionConfirmationEmail } from "./templates/submission-confirmation";
import type {
  NotifyRespondentInput,
  SendPasswordResetInput,
  SendPasswordResetSuccessInput,
  SendVerificationEmailInput,
  SendWelcomeEmailInput,
} from "./types";
import { renderPasswordResetEmail } from "./templates/password-reset";
import { renderPasswordResetSuccessEmail } from "./templates/password-reset-success";
import { getWelcomeEmailHtml } from "./templates/welcome";
import {renderVerificationEmail} from "./templates/email-verification"

export type { AnswerSummaryItem, NotifyRespondentInput } from "./types";
export { formatAnswerValue } from "./format";

function formatSubmittedAt(date: Date): string {
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

class EmailService {
  public async notifyRespondent(input: NotifyRespondentInput): Promise<boolean> {
    if (!isEmailConfigured() || !resend) {
      logger.debug("email.notifyRespondent skipped (RESEND_API_KEY or EMAIL_FROM not set)");
      return false;
    }

    const from = getFromAddress();
    if (!from) return false;

    const html = renderSubmissionConfirmationEmail({
      formTitle: input.formTitle,
      submittedAt: formatSubmittedAt(input.submittedAt),
      answersSummary: input.answersSummary,
      viewReportUrl: input.viewReportUrl,
    });

    const { error } = await resend.emails.send({
      from,
      to: input.email,
      subject: `Submission received: ${input.formTitle}`,
      html,
    });

    if (error) {
      throw new Error("Email provider rejected response copy");
    }
    return true;
  }

  public async sendPasswordReset(input: SendPasswordResetInput): Promise<void> {
    if (!isEmailConfigured() || !resend) {
      logger.error("email.sendPasswordReset skipped (RESEND_API_KEY or EMAIL_FROM not set)");
      return;
    }

    const from = getFromAddress();
    if (!from) return;

    try {
      const html = renderPasswordResetEmail({
        resetLink: input.resetLink,
      });

      const { error } = await resend.emails.send({
        from,
        to: input.email,
        subject: "Reset your password",
        html,
      });

      if (error) {
        logger.error("Failed to send password reset email");
      }
    } catch {
      logger.error("Unexpected error in sendPasswordReset:");
    }
  }

  public async sendPasswordResetSuccess(input: SendPasswordResetSuccessInput): Promise<void> {
    if (!isEmailConfigured() || !resend) {
      logger.debug(
        "Password reset confirmation skipped because email is unconfigured",
      );
      return;
    }

    const from = getFromAddress();
    if (!from) return;

    try {
      const html = renderPasswordResetSuccessEmail();

      const { error } = await resend.emails.send({
        from,
        to: input.email,
        subject: "Security Alert: Your password has been reset",
        html,
      });

      if (error) {
        logger.error(
          "Password reset confirmation email rejected",
        );
        return;
      }

      logger.info(`Password reset confirmation email sent successfully`);
    } catch {
      logger.error("Unexpected error in sendPasswordResetSuccess:");
    }
  }

  public async sendWelcomeEmail(input: SendWelcomeEmailInput): Promise<void> {
    if (!isEmailConfigured() || !resend) {
      logger.debug(
        `email.sendWelcomeEmail skipped for ${input.email} (RESEND_API_KEY or EMAIL_FROM not set)`,
      );
      return;
    }

    const from = getFromAddress();
    if (!from) return;

    try {
      const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://rivenforms.in"}/dashboard`;
      const html = getWelcomeEmailHtml({ name: input.name, dashboardUrl });

      const { error } = await resend.emails.send({
        from,
        to: input.email,
        subject: `Welcome aboard, ${input.name}! 🎉`,
        html,
      });

      if (error) {
        logger.error("Failed to send welcome email");
        return;
      }

      logger.info(`Welcome email sent successfully`);
    } catch {
      logger.error("Unexpected error in sendWelcomeEmail:");
    }
  }

  public async sendVerificationEmail(input: SendVerificationEmailInput): Promise<void> {
    if (!isEmailConfigured() || !resend) {
      logger.debug(
        `email.sendVerificationEmail skipped for ${input.email} (RESEND_API_KEY or EMAIL_FROM not set)`,
      );
      return;
    }

    const from = getFromAddress();
    if (!from) return;

    try {
      const html = renderVerificationEmail({
        name: input.name,
        verificationUrl: input.verificationUrl,
      });

      const { error } = await resend.emails.send({
        from,
        to: input.email,
        subject: "Verify your email address",
        html,
      });

      if (error) {
        logger.error("Failed to send verification email");
        return;
      }

      logger.info(`Verification email sent successfully`);
    } catch {
      logger.error("Unexpected error in sendVerificationEmail:");
    }
  }
}

export const emailService = new EmailService();
