export type AnswerSummaryItem = {
  label: string;
  value: string;
};

export type NotifyRespondentInput = {
  email: string;
  formTitle: string;
  submittedAt: Date;
  answersSummary: AnswerSummaryItem[];
  viewReportUrl?: string;
};

export type SendPasswordResetInput = {
  email: string;
  resetLink: string;
};

export type SendPasswordResetSuccessInput = {
  email: string;
};

export type SendWelcomeEmailInput = {
  email: string;
  name: string;
};

export interface SendVerificationEmailInput {
  email: string;
  name?: string;
  verificationUrl: string;
}