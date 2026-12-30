import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.string().url(),

  VITE_SOCKET_URL: z.string().url(),

  VITE_SOCKET_PATH: z.string().regex(/^\/[a-zA-Z0-9/._-]+$/).default("/socket.io"),

  VITE_SOCKET_RECONNECTION_ATTEMPTS: z.coerce.number().int().min(1).max(100).default(10),

  VITE_SOCKET_RECONNECTION_DELAY_MS: z.coerce.number().int().min(100).max(30_000).default(500),

  VITE_SOCKET_RECONNECTION_DELAY_MAX_MS: z.coerce.number().int().min(500).max(120_000).default(10_000),

  VITE_APP_NAME: z.string().default("QueueLess"),
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors,
  );

  throw new Error("Invalid frontend environment configuration");
}

export const env = {
  API_URL: parsedEnv.data.VITE_API_URL,

  SOCKET_URL: parsedEnv.data.VITE_SOCKET_URL,

  SOCKET_PATH: parsedEnv.data.VITE_SOCKET_PATH.replace(/\/+$/, ""),

  SOCKET_RECONNECTION_ATTEMPTS: parsedEnv.data.VITE_SOCKET_RECONNECTION_ATTEMPTS,

  SOCKET_RECONNECTION_DELAY_MS: parsedEnv.data.VITE_SOCKET_RECONNECTION_DELAY_MS,

  SOCKET_RECONNECTION_DELAY_MAX_MS: parsedEnv.data.VITE_SOCKET_RECONNECTION_DELAY_MAX_MS,

  APP_NAME: parsedEnv.data.VITE_APP_NAME,
};
