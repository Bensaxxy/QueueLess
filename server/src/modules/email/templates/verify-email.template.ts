
import {
  baseEmailTemplate,
} from "./base.template";

import type {
  EmailContent,
  VerifyEmailOptions,
} from "../email.types";

export const verifyEmailTemplate = (
  options: VerifyEmailOptions
): EmailContent => {
  const {
    firstName,
    verificationUrl,
    expiresInHours,
  } = options;

  const subject =
    "Verify your QueueLess email address";

  const message =
    "Thank you for joining QueueLess. " +
    "Please confirm your email address " +
    "to help us keep your account secure " +
    "and ensure you receive important updates.";

  const notice =
    `This verification link will expire ` +
    `in ${expiresInHours} hours.`;

  const footerMessage =
    "If you didn't create a QueueLess account " +
    "or request this verification email, " +
    "you can safely ignore this message.";

  const html = baseEmailTemplate({
    title: "Verify your email address",

    firstName,

    message,

    buttonText: "Verify my email",

    buttonUrl: verificationUrl,

    notice,

    footerMessage,
  });

  const text = `
Verify your QueueLess email address

Hi ${firstName},

${message}

Verify your email:
${verificationUrl}

${notice}

${footerMessage}

Best regards,
The QueueLess Team
  `.trim();

  return {
    subject,
    html,
    text,
  };
};
