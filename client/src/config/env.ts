import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.string().url(),

  VITE_SOCKET_URL: z.string().url(),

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

  APP_NAME: parsedEnv.data.VITE_APP_NAME,
};
