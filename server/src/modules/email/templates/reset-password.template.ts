import { baseEmailTemplate } from "./base.template";

import type { EmailContent, ResetPasswordEmailOptions } from "../email.types";

export const resetPasswordEmailTemplate = (
  options: ResetPasswordEmailOptions,
): EmailContent => {
  const { firstName, resetUrl, expiresInMinutes } = options;

  const subject = "Reset your QueueLess password";

  const message =
    "We received a request to reset your " +
    "QueueLess account password. Click the " +
    "button below to create a new password.";

  const notice =
    `This link will expire in ` +
    `${expiresInMinutes} minutes and ` +
    `can only be used once.`;

  const footerMessage =
    "If you didn't request a password reset, " +
    "you can safely ignore this email. " +
    "Your password will remain unchanged.";

  const html = baseEmailTemplate({
    title: "Reset your password",

    firstName,

    message,

    buttonText: "Reset my password",

    buttonUrl: resetUrl,

    notice,

    footerMessage,
  });

  const text = `
Reset your QueueLess password

Hi ${firstName},

${message}

Reset your password:
${resetUrl}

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
