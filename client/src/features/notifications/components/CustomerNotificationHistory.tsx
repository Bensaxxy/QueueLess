import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check } from "lucide-react";
import { useEffect } from "react";
import { NOTIFICATION_QUERY_KEYS } from "../constants/notification.constants";
import { listCustomerNotifications, markCustomerNotification } from "../services/notification.service";

export default function CustomerNotificationHistory({ ticketId, accessToken }: { ticketId: string; accessToken: string }) {
  const client = useQueryClient();
  const queryKey = NOTIFICATION_QUERY_KEYS.customerList(ticketId, { page: 1 });
  const query = useQuery({ queryKey, queryFn: () => listCustomerNotifications(ticketId, accessToken), enabled: Boolean(ticketId && accessToken), refetchInterval: 30_000, staleTime: 10_000 });
  useEffect(() => {
    const onFocus = () => { void client.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.customer(ticketId) }); };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [client, ticketId]);
  if (query.isPending || !query.data?.notifications.length) return null;
  return <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white"><div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3"><Bell size={17} className="text-emerald-600" /><h2 className="text-sm font-semibold text-gray-900">Ticket updates</h2></div><ul className="divide-y divide-gray-100">{query.data.notifications.slice(0, 5).map((item) => <li key={item.id} className="flex gap-3 px-4 py-3"><span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.readAt ? "bg-gray-200" : "bg-emerald-500"}`} /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-900">{item.title}</span><span className="mt-0.5 block text-xs leading-5 text-gray-600">{item.message}</span><time className="mt-1 block text-[11px] text-gray-400">{new Date(item.createdAt).toLocaleString()}</time></span>{!item.readAt && <button type="button" aria-label="Mark update as read" onClick={() => void markCustomerNotification(ticketId, accessToken, item.id, true).then(() => client.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.customer(ticketId) }))} className="self-start rounded p-1 text-gray-400 hover:text-emerald-700"><Check size={16} /></button>}</li>)}</ul></section>;
}
