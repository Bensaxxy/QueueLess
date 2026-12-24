import { useEffect, useState } from "react";

import { getElapsedSeconds } from "../utils/execution-time.utils";

interface UseElapsedTimeOptions {
  startedAt: string | null | undefined;

  enabled?: boolean;
}

export const useElapsedTime = ({
  startedAt,
  enabled = true,
}: UseElapsedTimeOptions): number | null => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled || !startedAt) {
      return;
    }

    const timestamp = Date.parse(startedAt);

    if (!Number.isFinite(timestamp)) {
      return;
    }

    const updateTime = () => {
      setNow(Date.now());
    };

    updateTime();

    const interval = window.setInterval(updateTime, 1_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        updateTime();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [startedAt, enabled]);

  return getElapsedSeconds(startedAt, now);
};
