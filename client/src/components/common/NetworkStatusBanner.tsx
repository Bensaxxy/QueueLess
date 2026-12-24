import { useEffect, useRef, useState } from "react";

import { Wifi, WifiOff } from "lucide-react";

import { useNetworkStatus } from "../../hooks/useNetworkStatus";

const RECONNECTED_DURATION_MS = 4000;

export default function NetworkStatusBanner() {
  const { isOnline } = useNetworkStatus();

  const wasOffline = useRef(!isOnline);

  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      wasOffline.current = true;

      return;
    }

    if (!wasOffline.current) {
      return;
    }

    wasOffline.current = false;

    setShowReconnected(true);

    const timeout = window.setTimeout(
      () => {
        setShowReconnected(false);
      },

      RECONNECTED_DURATION_MS,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [isOnline]);

  if (!isOnline) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 bg-amber-50 px-4 py-3 text-center text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
      >
        <WifiOff size={18} aria-hidden="true" className="shrink-0" />

        <span>You are offline. Some features may be unavailable.</span>
      </div>
    );
  }

  if (showReconnected) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
      >
        <Wifi size={18} aria-hidden="true" className="shrink-0" />

        <span>Your internet connection has been restored.</span>
      </div>
    );
  }

  return null;
}
