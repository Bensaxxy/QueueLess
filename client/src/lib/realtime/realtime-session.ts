import type { QueueLessSocket } from "./realtime.types";

const activeSockets = new Set<QueueLessSocket>();

export const registerRealtimeSocket = (socket: QueueLessSocket): (() => void) => {
  activeSockets.add(socket);
  return () => activeSockets.delete(socket);
};

export const disconnectRealtime = (): void => {
  for (const socket of activeSockets) socket.disconnect();
  activeSockets.clear();
};
