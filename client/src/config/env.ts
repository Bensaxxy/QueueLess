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

export const env = {
  // Production is served by Vercel and reaches Render through same-origin
  // rewrites. This keeps auth cookies first-party on mobile browsers.
  API_URL: import.meta.env.PROD
    ? "/api/v1"
    : parsedEnv.data.VITE_API_URL,

  // When API traffic is proxied through the app origin, Socket.IO should
  // use that same origin so mobile browsers can send the session cookie.
  SOCKET_URL: import.meta.env.PROD || parsedEnv.data.VITE_API_URL.startsWith("/")
    ? undefined
    : parsedEnv.data.VITE_SOCKET_URL,

  SOCKET_PATH: parsedEnv.data.VITE_SOCKET_PATH.replace(/\/+$/, ""),

  SOCKET_RECONNECTION_ATTEMPTS: parsedEnv.data.VITE_SOCKET_RECONNECTION_ATTEMPTS,

  SOCKET_RECONNECTION_DELAY_MS: parsedEnv.data.VITE_SOCKET_RECONNECTION_DELAY_MS,

  SOCKET_RECONNECTION_DELAY_MAX_MS: parsedEnv.data.VITE_SOCKET_RECONNECTION_DELAY_MAX_MS,

  APP_NAME: parsedEnv.data.VITE_APP_NAME,
};
