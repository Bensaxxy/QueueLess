import { baseEmailTemplate } from "./base.template";

import type { EmailContent, WelcomeEmailOptions } from "../email.types";

export const welcomeEmailTemplate = (
  options: WelcomeEmailOptions,
): EmailContent => {
  const { firstName, dashboardUrl } = options;

  const subject = "Welcome to QueueLess!";

  const message =
    "We're excited to have you on board. " +
    "QueueLess helps you manage your queues " +
    "effortlessly and give your customers " +
    "more time for what matters.";

  const notice =
    "Get started by setting up your business, " +
    "creating your first queue and sharing " +
    "your queue link with customers.";

  const html = baseEmailTemplate({
    title: "Welcome to QueueLess!",

    firstName,

    message,

    buttonText: "Sign in to QueueLess",

    buttonUrl: dashboardUrl,

    notice,

    footerMessage:
      "We're glad you're here. Let's create " +
      "a better waiting experience together.",
  });

  const text = `
Welcome to QueueLess!

Hi ${firstName},

${message}

${notice}

Go to your dashboard:
${dashboardUrl}

Best regards,
The QueueLess Team
  `.trim();

  return {
    subject,
    html,
    text,
  };
};
