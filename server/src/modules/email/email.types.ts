export interface EmailContent {
  subject: string;

  html: string;

  text: string;
}

export interface SendEmailOptions extends EmailContent {
  to: string;
}

export interface SendEmailResult {
  messageId: string;

  accepted: string[];

  rejected: string[];

  previewUrl: string | null;
}

export interface WelcomeEmailOptions {
  firstName: string;

  dashboardUrl: string;
}

export interface ResetPasswordEmailOptions {
  firstName: string;

  resetUrl: string;

  expiresInMinutes: number;
}

export interface VerifyEmailOptions {
  firstName: string;

  verificationUrl: string;

  expiresInHours: number;
}
