import { useEffect, useState } from "react";
import { toast } from "sonner";
import { removeBusinessPushSubscription, removeCustomerPushSubscription, saveCustomerPushSubscription, savePushSubscription } from "../services/notification.service";

const publicKey = import.meta.env.VITE_WEB_PUSH_PUBLIC_KEY as string | undefined;
const decodeKey = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));

export default function EnablePushButton({ ticketId, accessToken }: { ticketId?: string; accessToken?: string } = {}) {
  const [busy, setBusy] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.ready.then(async (registration) => setHasSubscription(Boolean(await registration.pushManager.getSubscription()))).catch(() => undefined);
  }, []);
  if (!publicKey || !("serviceWorker" in navigator) || !("PushManager" in window)) return null;
  const enable = async () => {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Allow notifications in your browser settings to continue.");
      const registration = await navigator.serviceWorker.register("/sw.js");
      const current = await registration.pushManager.getSubscription();
      if (current) {
        const endpointHash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(current.endpoint))), (value) => value.toString(16).padStart(2, "0")).join("");
        if (ticketId && accessToken) await removeCustomerPushSubscription(ticketId, accessToken, endpointHash);
        else await removeBusinessPushSubscription(endpointHash);
        await current.unsubscribe();
        setHasSubscription(false);
        toast.success("Browser notifications are off.");
        return;
      }
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(publicKey) });
      if (ticketId && accessToken) await saveCustomerPushSubscription(ticketId, accessToken, subscription.toJSON());
      else await savePushSubscription(subscription.toJSON());
      setHasSubscription(true);
      toast.success("Browser notifications are on.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not enable browser notifications."); }
    finally { setBusy(false); }
  };
  return <button type="button" disabled={busy} onClick={() => void enable()} className="min-h-10 rounded-lg border border-emerald-200 px-3 text-sm font-semibold text-emerald-700 disabled:opacity-50">{busy ? "Updating…" : hasSubscription ? "Disable browser notifications" : "Enable browser notifications"}</button>;
}
