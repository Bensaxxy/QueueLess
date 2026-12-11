import nodemailer, { type Transporter } from "nodemailer";

import { env } from "../../config/env";

let transporterPromise: Promise<Transporter> | null = null;

// ========================================
// CREATE EMAIL TRANSPORTER
// ========================================

const createEmailTransporter = async (): Promise<Transporter> => {
  if (env.EMAIL_MODE === "ethereal") {
    const testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,

      port: testAccount.smtp.port,

      secure: testAccount.smtp.secure,

      requireTLS: !testAccount.smtp.secure,

      auth: {
        user: testAccount.user,

        pass: testAccount.pass,
      },

      connectionTimeout: 10000,

      greetingTimeout: 10000,

      socketTimeout: 30000,
    });

    console.log("Ethereal email transporter initialized");

    return transporter;
  }

  // Production SMTP transporter.

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,

    port: env.SMTP_PORT,

    secure: env.SMTP_SECURE,

    requireTLS: !env.SMTP_SECURE,

    auth: {
      user: env.SMTP_USER,

      pass: env.SMTP_PASS,
    },

    connectionTimeout: 10000,

    greetingTimeout: 10000,

    socketTimeout: 30000,
  });

  console.log("SMTP email transporter initialized");

  return transporter;
};

// ========================================
// GET SHARED TRANSPORTER
// ========================================

export const getEmailTransporter = (): Promise<Transporter> => {
  if (transporterPromise) {
    return transporterPromise;
  }

  const pendingTransporter = createEmailTransporter().catch(
    (error: unknown) => {
      transporterPromise = null;

      throw error;
    },
  );

  transporterPromise = pendingTransporter;

  return pendingTransporter;
};

// ========================================
// VERIFY EMAIL CONNECTION
// ========================================

export const verifyEmailConnection = async (): Promise<boolean> => {
  const transporter = await getEmailTransporter();

  await transporter.verify();

  return true;
};
