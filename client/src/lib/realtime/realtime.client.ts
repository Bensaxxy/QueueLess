import { io } from "socket.io-client";
import { env } from "../../config/env";
import type { QueueLessSocket } from "./realtime.types";

export const createBusinessSocket = (accessToken: string): QueueLessSocket =>
  io(env.SOCKET_URL, {
    path: env.SOCKET_PATH,
    autoConnect: false,
    withCredentials: true,
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: env.SOCKET_RECONNECTION_ATTEMPTS,
    reconnectionDelay: env.SOCKET_RECONNECTION_DELAY_MS,
    reconnectionDelayMax: env.SOCKET_RECONNECTION_DELAY_MAX_MS,
    auth: {
      type: "business",
      accessToken,
      businessId: (() => {
        try { return localStorage.getItem("queueless.activeBusinessId") ?? undefined; }
        catch { return undefined; }
      })(),
    },
  });

export const createCustomerSocket = (
  ticketId: string,
  accessToken: string,
): QueueLessSocket =>
  io(env.SOCKET_URL, {
    path: env.SOCKET_PATH,
    autoConnect: false,
    withCredentials: false,
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: env.SOCKET_RECONNECTION_ATTEMPTS,
    reconnectionDelay: env.SOCKET_RECONNECTION_DELAY_MS,
    reconnectionDelayMax: env.SOCKET_RECONNECTION_DELAY_MAX_MS,
    auth: { type: "customer", ticketId, accessToken },
  });
