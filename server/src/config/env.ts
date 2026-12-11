import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),

    PORT: z.coerce.number().int().min(1).max(65535).default(5000),

    CLIENT_URL: z.string().url().default("http://localhost:5173"),

    MONGODB_URI: z
      .string()
      .min(1, "MongoDB connection URI is required")
      .refine(
        (value) =>
          value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"),
        {
          message: "Invalid MongoDB connection URI",
        },
      ),

    JWT_ACCESS_SECRET: z.string().min(64, "Access token secret is too short"),

    JWT_REFRESH_SECRET: z.string().min(64, "Refresh token secret is too short"),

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
  })
  .refine((data) => data.JWT_ACCESS_SECRET !== data.JWT_REFRESH_SECRET, {
    message: "JWT secrets must be different",
    path: ["JWT_REFRESH_SECRET"],
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors,
  );

  process.exit(1);
}

export const env = parsedEnv.data;
