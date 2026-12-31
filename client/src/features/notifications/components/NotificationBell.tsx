import { Bell, CheckCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { APP_ROUTES } from "../../../routes/route.constants";
import { useAuthStore } from "../../auth/stores/auth.store";
import { useNotifications } from "../hooks/useNotifications";

export default function NotificationBell() {
  const user = useAuthStore((state) => state.user);
  const { unread, list, markRead, markAll } = useNotifications(user?.id ?? "");
  const items = list.data?.notifications.slice(0, 5) ?? [];
  return (
    <details className="relative">
      <summary aria-label={`Notifications${unread.data ? `, ${unread.data} unread` : ""}`} className="relative flex size-10 cursor-pointer list-none items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
        <Bell size={21} strokeWidth={1.8} />
        {!!unread.data && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-emerald-600 px-1 text-center text-[10px] font-bold leading-4 text-white">{unread.data > 99 ? "99+" : unread.data}</span>}
      </summary>
      <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3"><h2 className="font-semibold text-gray-900">Notifications</h2><button type="button" onClick={() => markAll.mutate()} disabled={!unread.data} className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 disabled:opacity-40"><CheckCheck size={14} />Mark all read</button></div>
        {items.length ? <ul className="max-h-96 divide-y divide-gray-100 overflow-y-auto">{items.map((item) => <li key={item.id}><button type="button" onClick={() => !item.readAt && markRead.mutate({ id: item.id, read: true })} className="w-full px-4 py-3 text-left hover:bg-gray-50"><div className="flex items-start gap-2"><span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.readAt ? "bg-gray-200" : "bg-emerald-500"}`} /><span className="min-w-0"><span className="block text-sm font-semibold text-gray-900">{item.title}</span><span className="mt-0.5 block text-xs leading-5 text-gray-600">{item.message}</span><span className="mt-1 block text-[11px] text-gray-400">{new Date(item.createdAt).toLocaleString()}</span></span></div></button></li>)}</ul> : <p className="px-4 py-8 text-center text-sm text-gray-500">You’re all caught up.</p>}
        <Link to={APP_ROUTES.NOTIFICATIONS} className="block border-t border-gray-100 px-4 py-3 text-center text-sm font-semibold text-emerald-700 hover:bg-gray-50">View all notifications</Link>
      </div>
    </details>
  );
}
