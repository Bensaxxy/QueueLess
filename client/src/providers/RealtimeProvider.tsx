import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuthStore } from "../features/auth/stores/auth.store";
import { captureSession, isCurrentSession } from "../lib/session/session-manager";
import { createBusinessSocket } from "../lib/realtime/realtime.client";
import type { QueueLessSocket } from "../lib/realtime/realtime.types";
import { useAuthSessionLifecycle } from "./SessionLifecycleProvider";
import { registerRealtimeSocket } from "../lib/realtime/realtime-session";
import { useQueryClient } from "@tanstack/react-query";
import { scheduleBusinessCacheSync } from "../lib/synchronization/business-cache-sync";
import { scheduleTicketExecutionSync, scheduleTicketLifecycleSync } from "../lib/synchronization/ticket-cache-sync";
import type { BusinessChangedData, RealtimeEvent } from "../lib/realtime/realtime.types";
import { refreshAccessToken } from "../services/refresh.service";
import { getRealtimeAccessToken } from "../services/realtime-auth.service";
import axios from "axios";
import { QUEUE_QUERY_KEYS } from "../features/queues/constants/queue.constants";
import { SERVICE_QUERY_KEYS } from "../features/services/constants/service.constants";

interface RealtimeContextValue {
  socket: QueueLessSocket | null;
  isConnected: boolean;
  isReady: boolean;
}

const RealtimeContext = createContext<RealtimeContextValue>({ socket: null, isConnected: false, isReady: false });

export default function RealtimeProvider({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const { endSession } = useAuthSessionLifecycle();
  const queryClient = useQueryClient();
  const socketRef = useRef<QueueLessSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (status !== "authenticated" || !user || !captureSession()) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setIsReady(false);
      return;
    }

    const session = captureSession();
    if (!session) return;
    const socket = createBusinessSocket("");
    socketRef.current = socket;
    const unregisterSocket = registerRealtimeSocket(socket);
    let refreshInProgress = false;
    let refreshFailures = 0;
    let refreshRetry: ReturnType<typeof setTimeout> | undefined;
    const connectWithFreshToken = async (): Promise<void> => {
      if (refreshInProgress || !isCurrentSession(session.identity)) return;
      refreshInProgress = true;
      try {
        await refreshAccessToken();
        const accessToken = await getRealtimeAccessToken();
        refreshFailures = 0;
        if (isCurrentSession(session.identity)) {
          socket.auth = {
            type: "business",
            accessToken,
            businessId: (() => {
              try { return localStorage.getItem("queueless.activeBusinessId") ?? undefined; }
              catch { return undefined; }
            })(),
          };
          socket.connect();
        }
      } catch (error) {
        const statusCode = axios.isAxiosError(error) ? error.response?.status : undefined;
        if (statusCode === 401 || statusCode === 403) {
          void endSession("expired");
        } else if (refreshFailures < 3 && isCurrentSession(session.identity)) {
          refreshFailures += 1;
          refreshRetry = setTimeout(() => void connectWithFreshToken(), 5_000 * refreshFailures);
        }
      } finally {
        refreshInProgress = false;
      }
    };
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => { setIsConnected(false); setIsReady(false); };
    const onReady = () => setIsReady(true);
    const onRevoked = (payload: { code: string }) => {
      if (payload.code === "REALTIME_TOKEN_EXPIRED") {
        void connectWithFreshToken();
      } else if (payload.code === "REALTIME_BUSINESS_ACCESS_REVOKED") {
        void queryClient.cancelQueries().finally(() => {
          queryClient.clear();
          window.setTimeout(() => {
            if (isCurrentSession(session.identity)) {
              void connectWithFreshToken();
            }
          }, 250);
        });
      } else {
        void endSession("expired");
      }
    };
    const onConnectError = (error: Error & { data?: { code?: string; retryable?: boolean } }) => {
      if (error.data?.retryable === false) {
        if (error.data.code === "REALTIME_TOKEN_EXPIRED") {
          socket.disconnect();
          void connectWithFreshToken();
        } else if (error.data.code === "REALTIME_BUSINESS_ACCESS_REVOKED") {
          socket.disconnect();
        } else {
          socket.disconnect();
          void endSession("expired");
        }
      }
    };
    const onBusinessChanged = (event: RealtimeEvent<BusinessChangedData>) => {
      const data = event.data;
      if (event.version !== 1 || !isCurrentSession(session.identity) || !data.businessId) return;
      if (data.resourceType === "ticket" && data.queueId) {
        const actionMap: Record<string, "CALL_NEXT" | "START_SERVICE" | "COMPLETE_SERVICE" | "SKIP_TICKET" | "REQUEUE_TICKET" | "CANCEL_TICKET"> = {
          "ticket.called": "CALL_NEXT", "ticket.started": "START_SERVICE", "ticket.completed": "COMPLETE_SERVICE", "ticket.skipped": "SKIP_TICKET", "ticket.requeued": "REQUEUE_TICKET", "ticket.cancelled": "CANCEL_TICKET",
        };
        const executionAction = actionMap[data.action];
        if (executionAction) {
          scheduleTicketExecutionSync(queryClient, { businessId: data.businessId, queueId: data.queueId, ticketId: data.resourceId, action: executionAction, requestId: data.requestId, executionRevision: data.executionRevision });
        } else if (data.action === "ticket.created") {
          scheduleTicketLifecycleSync(queryClient, { businessId: data.businessId, queueId: data.queueId, ticketId: data.resourceId, event: "ticket.created", source: "realtime", requestId: data.requestId, executionRevision: data.executionRevision });
        }
        return;
      }
      if (data.resourceType === "queue") {
        const eventMap: Record<string, "queue.created" | "queue.updated" | "queue.status_changed" | "queue.archived" | "queue.restored"> = {
          "queue.created": "queue.created", "queue.updated": "queue.updated", "queue.opened": "queue.status_changed", "queue.paused": "queue.status_changed", "queue.closed": "queue.status_changed", "queue.archived": "queue.archived", "queue.restored": "queue.restored",
        };
        const syncEvent = eventMap[data.action];
        if (syncEvent) scheduleBusinessCacheSync(queryClient, { businessId: data.businessId, resourceId: data.resourceId, event: syncEvent });
        void queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.business(data.businessId) });
        return;
      }
      const serviceMap: Record<string, "service.created" | "service.updated" | "service.activated" | "service.deactivated"> = {
        "service.created": "service.created", "service.updated": "service.updated", "service.activated": "service.activated", "service.deactivated": "service.deactivated",
      };
      const serviceEvent = serviceMap[data.action];
      if (serviceEvent) scheduleBusinessCacheSync(queryClient, { businessId: data.businessId, resourceId: data.resourceId, event: serviceEvent });
      if (serviceEvent) {
        void queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.business(data.businessId) });
        void queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEYS.business(data.businessId) });
      }
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("server:ready", onReady);
    socket.on("auth:revoked", onRevoked);
    socket.on("business:changed", onBusinessChanged);
    socket.on("connect_error", onConnectError);
    void connectWithFreshToken();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("server:ready", onReady);
      socket.off("auth:revoked", onRevoked);
      socket.off("business:changed", onBusinessChanged);
      socket.off("connect_error", onConnectError);
      if (refreshRetry !== undefined) clearTimeout(refreshRetry);
      socket.disconnect();
      unregisterSocket();
      if (socketRef.current === socket) socketRef.current = null;
      setIsConnected(false);
      setIsReady(false);
    };
  }, [endSession, queryClient, status, user]);

  const value = useMemo(() => ({ socket: socketRef.current, isConnected, isReady }), [isConnected, isReady]);
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export const useRealtimeConnection = (): RealtimeContextValue => useContext(RealtimeContext);
