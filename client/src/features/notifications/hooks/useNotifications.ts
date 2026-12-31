import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useRealtimeConnection } from "../../../providers/RealtimeProvider";
import { NOTIFICATION_QUERY_KEYS } from "../constants/notification.constants";
import { archiveBusinessNotification, getBusinessUnread, listBusinessNotifications, markBusinessNotification, markAllBusinessNotifications } from "../services/notification.service";

export const useNotifications = (businessId: string, page = 1) => {
  const client = useQueryClient();
  const { socket } = useRealtimeConnection();
  const list = useQuery({ queryKey: NOTIFICATION_QUERY_KEYS.businessList(businessId, { page, status: "all" }), queryFn: () => listBusinessNotifications(page), enabled: Boolean(businessId), refetchInterval: 60_000, staleTime: 15_000 });
  const unread = useQuery({ queryKey: NOTIFICATION_QUERY_KEYS.businessUnread(businessId), queryFn: getBusinessUnread, enabled: Boolean(businessId), refetchInterval: 60_000, staleTime: 15_000 });
  useEffect(() => {
    if (!socket || !businessId) return;
    const changed = (event: { recipientType: string; recipientId: string }) => {
      if (event.recipientType !== "business" || event.recipientId !== businessId) return;
      void client.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.business(businessId) });
    };
    socket.on("notification:changed", changed);
    return () => { socket.off("notification:changed", changed); };
  }, [businessId, client, socket]);
  const invalidate = () => Promise.all([
    client.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.business(businessId) }),
  ]);
  const markRead = useMutation({ mutationFn: ({ id, read }: { id: string; read: boolean }) => markBusinessNotification(id, read), onSuccess: invalidate });
  const markAll = useMutation({ mutationFn: markAllBusinessNotifications, onSuccess: invalidate });
  const archive = useMutation({ mutationFn: archiveBusinessNotification, onSuccess: invalidate });
  return { list, unread, markRead, markAll, archive };
};
