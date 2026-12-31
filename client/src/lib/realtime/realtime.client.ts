import { io } from "socket.io-client";
import { env } from "../../config/env";
import type { QueueLessSocket } from "./realtime.types";

export const createBusinessSocket = (): QueueLessSocket =>
  io(env.SOCKET_URL, {
    path: env.SOCKET_PATH,
    autoConnect: false,
    withCredentials: true,
    transports: ["polling", "websocket"],
    reconnection: true,
    reconnectionAttempts: env.SOCKET_RECONNECTION_ATTEMPTS,
    reconnectionDelay: env.SOCKET_RECONNECTION_DELAY_MS,
    reconnectionDelayMax: env.SOCKET_RECONNECTION_DELAY_MAX_MS,
    auth: { type: "business" },
  });

export const createCustomerSocket = (
  ticketId: string,
  accessToken: string,
): QueueLessSocket =>
  io(env.SOCKET_URL, {
    path: env.SOCKET_PATH,
    autoConnect: false,
    withCredentials: false,
    transports: ["polling", "websocket"],
    reconnection: true,
    reconnectionAttempts: env.SOCKET_RECONNECTION_ATTEMPTS,
    reconnectionDelay: env.SOCKET_RECONNECTION_DELAY_MS,
    reconnectionDelayMax: env.SOCKET_RECONNECTION_DELAY_MAX_MS,
    auth: { type: "customer", ticketId, accessToken },
  });
