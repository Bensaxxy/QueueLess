import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z
    .union([z.string().url(), z.string().startsWith("/")])
    .default("/api/v1"),

  VITE_SOCKET_URL: z.string().url().optional(),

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

if (import.meta.env.PROD && !parsedEnv.data.VITE_SOCKET_URL) {
  throw new Error("VITE_SOCKET_URL must point to the Socket.IO server in production");
}

export const env = {
  // Keep API requests on the Vercel origin so authentication cookies stay
  // first-party. The realtime transport connects directly to Render.
  API_URL: import.meta.env.PROD
    ? "/api/v1"
    : parsedEnv.data.VITE_API_URL,

  SOCKET_URL: parsedEnv.data.VITE_SOCKET_URL,

  SOCKET_PATH: parsedEnv.data.VITE_SOCKET_PATH.replace(/\/+$/, ""),

  SOCKET_RECONNECTION_ATTEMPTS: parsedEnv.data.VITE_SOCKET_RECONNECTION_ATTEMPTS,

  SOCKET_RECONNECTION_DELAY_MS: parsedEnv.data.VITE_SOCKET_RECONNECTION_DELAY_MS,

  SOCKET_RECONNECTION_DELAY_MAX_MS: parsedEnv.data.VITE_SOCKET_RECONNECTION_DELAY_MAX_MS,

  APP_NAME: parsedEnv.data.VITE_APP_NAME,
};
