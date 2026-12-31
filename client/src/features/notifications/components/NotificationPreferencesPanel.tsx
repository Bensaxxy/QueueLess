import { useState } from "react";
import { BellRing, Mail, Smartphone } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { NOTIFICATION_QUERY_KEYS } from "../constants/notification.constants";
import { getBusinessPreferences, getCustomerPreferences, updateBusinessPreferences, updateCustomerPreferences } from "../services/notification.service";
import type { NotificationPreferences } from "../types/notification.types";

export default function NotificationPreferencesPanel({ ticketId, accessToken }: { ticketId?: string; accessToken?: string } = {}) {
  const client = useQueryClient();
  const customer = Boolean(ticketId && accessToken);
  const scopeId = ticketId ?? "current";
  const [message, setMessage] = useState("");
  const query = useQuery({ queryKey: customer ? NOTIFICATION_QUERY_KEYS.customerPreferences(scopeId) : NOTIFICATION_QUERY_KEYS.businessPreferences(scopeId), queryFn: () => customer ? getCustomerPreferences(ticketId!, accessToken!) : getBusinessPreferences() });
  const update = useMutation({ mutationFn: (value: Partial<NotificationPreferences>) => customer ? updateCustomerPreferences(ticketId!, accessToken!, value) : updateBusinessPreferences(value), onSuccess: async () => { setMessage("Preferences saved."); await client.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.all }); } });
  const preferences = query.data;
  const pushAvailable = Boolean(import.meta.env.VITE_WEB_PUSH_PUBLIC_KEY);
  const changeChannel = (key: keyof NotificationPreferences["channels"], value: boolean) => {
    if (!preferences) return;
    setMessage("");
    update.mutate({ channels: { ...preferences.channels, [key]: value } });
  };
  return <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><BellRing className="size-5 text-emerald-600" /><div><h2 className="font-semibold text-gray-900">Notifications</h2><p className="text-sm text-gray-500">Choose how QueueLess sends updates.</p></div></div>{query.isPending ? <p className="mt-5 text-sm text-gray-500">Loading preferences…</p> : preferences ? <div className="mt-5 space-y-3">{([ ["inApp", "In-app notifications", BellRing], ["email", "Email notifications", Mail], ["push", "Browser push notifications", Smartphone] ] as const).map(([key, label, Icon]) => <label key={key} className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3"><span className="flex items-center gap-3 text-sm font-medium text-gray-800"><Icon size={17} className="text-gray-500" />{label}</span><input type="checkbox" checked={preferences.channels[key]} disabled={update.isPending || (key === "email" && !preferences.emailAvailable) || (key === "push" && !pushAvailable)} onChange={(event) => changeChannel(key, event.target.checked)} className="size-4 accent-emerald-600" /></label>)}{!preferences.emailAvailable && <p className="text-xs text-gray-500">Add an email address to enable email notifications.</p>}{!pushAvailable && <p className="text-xs text-gray-500">Browser push is unavailable until the server VAPID keys and frontend public key are configured.</p>}<div aria-live="polite" className="min-h-5 text-xs text-emerald-700">{message}</div></div> : <div role="alert" className="mt-4 text-sm text-red-700">Notification preferences could not be loaded.</div>}</section>;
}
