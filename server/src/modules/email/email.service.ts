import nodemailer from "nodemailer";

import { env } from "../../config/env";

import { getEmailTransporter } from "./email.config";

import type {
  SendEmailOptions,
  SendEmailResult,
  WelcomeEmailOptions,
  ResetPasswordEmailOptions,
  VerifyEmailOptions,
} from "./email.types";

import { welcomeEmailTemplate } from "./templates/welcome.template";

import { resetPasswordEmailTemplate } from "./templates/reset-password.template";

import { verifyEmailTemplate } from "./templates/verify-email.template";
import {
  PasswordChangedEmailData,
  passwordChangedTemplate,
} from "./templates/password-changed.template";

// ========================================
// SEND GENERIC EMAIL
// ========================================

export const sendEmail = async (
  options: SendEmailOptions,
): Promise<SendEmailResult> => {
  const transporter = await getEmailTransporter();

  const info = await transporter.sendMail({
    from: {
      name: env.EMAIL_FROM_NAME,

      address: env.EMAIL_FROM_ADDRESS,
    },

    to: options.to,

    subject: options.subject,

    html: options.html,

    text: options.text,

    disableFileAccess: true,

    disableUrlAccess: true,
  });

  const accepted = (info.accepted ?? []).map(String);

  const rejected = (info.rejected ?? []).map(String);

  if (accepted.length === 0) {
    throw new Error("The email was not accepted by the SMTP server");
  }

  const previewUrl =
    env.EMAIL_MODE === "ethereal"
      ? nodemailer.getTestMessageUrl(info) || null
      : null;

  console.log("Email accepted by SMTP server:", info.messageId);

  return {
    messageId: info.messageId,

    accepted,

    rejected,

    previewUrl,
  };
};

// ========================================
// SEND WELCOME EMAIL
// ========================================

export const sendWelcomeEmail = async (
  to: string,

  options: WelcomeEmailOptions,
): Promise<SendEmailResult> => {
  const content = welcomeEmailTemplate(options);

  return sendEmail({
    to,

    ...content,
  });
};

// ========================================
// SEND PASSWORD RESET EMAIL
// ========================================

export const sendPasswordResetEmail = async (
  to: string,

  options: ResetPasswordEmailOptions,
): Promise<SendEmailResult> => {
  const content = resetPasswordEmailTemplate(options);

  return sendEmail({
    to,

    ...content,
  });
};

// ========================================
// SEND EMAIL VERIFICATION
// ========================================

export const sendVerificationEmail = async (
  to: string,

  options: VerifyEmailOptions,
): Promise<SendEmailResult> => {
  const content = verifyEmailTemplate(options);

  return sendEmail({
    to,

    ...content,
  });
};

export const sendPasswordChangedEmail = async (
  to: string,
  data: PasswordChangedEmailData,
) => {
  const template = passwordChangedTemplate(data);

  return sendEmail({
    to,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
};
