import { io } from "socket.io-client";
import { env } from "../../config/env";
import type { QueueLessSocket } from "./realtime.types";

// Vercel's external rewrite reliably forwards Socket.IO's HTTP polling
// requests. Keep production on polling so a failed WebSocket upgrade cannot
// prevent the realtime connection from being established.
const socketTransports: ("polling" | "websocket")[] = import.meta.env.PROD
  ? ["polling"]
  : ["websocket", "polling"];

export const createBusinessSocket = (): QueueLessSocket => io(env.SOCKET_URL, {
  path: env.SOCKET_PATH,
  autoConnect: false,
  withCredentials: true,
  transports: socketTransports,
  reconnection: true,
  reconnectionAttempts: env.SOCKET_RECONNECTION_ATTEMPTS,
  reconnectionDelay: env.SOCKET_RECONNECTION_DELAY_MS,
  reconnectionDelayMax: env.SOCKET_RECONNECTION_DELAY_MAX_MS,
  auth: { type: "business" },
});

export const createCustomerSocket = (ticketId: string, accessToken: string): QueueLessSocket => io(env.SOCKET_URL, {
  path: env.SOCKET_PATH,
  autoConnect: false,
  withCredentials: false,
  transports: socketTransports,
  reconnection: true,
  reconnectionAttempts: env.SOCKET_RECONNECTION_ATTEMPTS,
  reconnectionDelay: env.SOCKET_RECONNECTION_DELAY_MS,
  reconnectionDelayMax: env.SOCKET_RECONNECTION_DELAY_MAX_MS,
  auth: { type: "customer", ticketId, accessToken },
});

