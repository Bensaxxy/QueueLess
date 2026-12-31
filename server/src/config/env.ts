import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    PORT: z.coerce.number().int().min(1).max(65535).default(5000),

    CLIENT_URL: z.string().url().default("http://localhost:5173"),

    MONGODB_URI: z
      .string()
      .min(1)
      .refine(
        (value) =>
          value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"),
        "Invalid MongoDB connection URI",
      ),

    JWT_ACCESS_SECRET: z.string().min(64),

    JWT_REFRESH_SECRET: z.string().min(64),

    JWT_ACCESS_EXPIRES_IN: z
      .string()
      .regex(/^[1-9]\d*[smhd]$/)
      .default("15m"),

    JWT_REFRESH_EXPIRES_IN: z
      .string()
      .regex(/^[1-9]\d*[smhd]$/)
      .default("7d"),

    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),

    SESSION_MAX_AGE_DAYS: z.coerce.number().int().min(1).max(90).default(30),

    // ====================================
    // EMAIL CONFIGURATION
    // ====================================

    EMAIL_MODE: z.enum(["ethereal", "smtp"]).default("ethereal"),

    EMAIL_FROM_NAME: z.string().min(1).max(100).default("QueueLess"),

    EMAIL_FROM_ADDRESS: z
      .string()
      .email()
      .default("no-reply@queueless.example"),

    SMTP_HOST: z.string().default(""),

    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),

    SMTP_SECURE: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),

    SMTP_USER: z.string().default(""),

    SMTP_PASS: z.string().default(""),

    // Brevo's HTTPS API works on Render Free, where SMTP ports are blocked.
    BREVO_API_KEY: z.string().trim().default(""),

    CLOUDINARY_CLOUD_NAME: z.string().trim().min(1),
    CLOUDINARY_API_KEY: z.string().trim().min(1),
    CLOUDINARY_API_SECRET: z.string().trim().min(1),

    WEB_PUSH_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    WEB_PUSH_VAPID_PUBLIC_KEY: z.string().default(""),
    WEB_PUSH_VAPID_PRIVATE_KEY: z.string().default(""),
    WEB_PUSH_VAPID_SUBJECT: z.string().default(""),
  })
  .superRefine((data, context) => {
    if (data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET) {
      context.addIssue({
        code: "custom",

        path: ["JWT_REFRESH_SECRET"],

        message: "Access and refresh token secrets must be different",
      });
    }

    if (data.NODE_ENV === "production" && data.EMAIL_MODE !== "smtp") {
      context.addIssue({
        code: "custom",

        path: ["EMAIL_MODE"],

        message: "Production requires SMTP email delivery",
      });
    }

    if (data.WEB_PUSH_ENABLED) {
      const pushFields = [
        ["WEB_PUSH_VAPID_PUBLIC_KEY", data.WEB_PUSH_VAPID_PUBLIC_KEY],
        ["WEB_PUSH_VAPID_PRIVATE_KEY", data.WEB_PUSH_VAPID_PRIVATE_KEY],
        ["WEB_PUSH_VAPID_SUBJECT", data.WEB_PUSH_VAPID_SUBJECT],
      ] as const;

      for (const [field, value] of pushFields) {
        if (!value.trim()) {
          context.addIssue({
            code: "custom",
            path: [field],
            message: `${field} is required when Web Push is enabled`,
          });
        }
      }

      if (
        data.WEB_PUSH_VAPID_SUBJECT &&
        !/^mailto:.+@.+$|^https:\/\//.test(data.WEB_PUSH_VAPID_SUBJECT)
      ) {
        context.addIssue({
          code: "custom",
          path: ["WEB_PUSH_VAPID_SUBJECT"],
          message: "WEB_PUSH_VAPID_SUBJECT must be a mailto: or https: URL",
        });
      }
    }

    if (data.EMAIL_MODE === "smtp") {
      const requiredFields = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"] as const;

      for (const field of requiredFields) {
        if (!data[field].trim()) {
          context.addIssue({
            code: "custom",

            path: [field],

            message: `${field} is required in SMTP mode`,
          });
        }
      }

      if (data.EMAIL_FROM_ADDRESS.endsWith(".example")) {
        context.addIssue({
          code: "custom",

          path: ["EMAIL_FROM_ADDRESS"],

          message: "SMTP mode requires a real sender email address",
        });
      }
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:");

  console.error(parsedEnv.error.flatten().fieldErrors);

  process.exit(1);
}

export const env = parsedEnv.data;
