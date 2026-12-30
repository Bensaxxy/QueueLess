import { WifiOff } from "lucide-react";
import { useRealtimeConnection } from "../../providers/RealtimeProvider";

export default function RealtimeStatusNotice() {
  const { isReady } = useRealtimeConnection();
  if (isReady) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"
    >
      <WifiOff size={15} aria-hidden="true" className="shrink-0 text-slate-500" />
      Live updates are reconnecting. QueueLess will keep refreshing data from the server.
    </div>
  );
}
