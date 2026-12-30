import {
  registerSessionCleanup,
} from "./session-cleanup";

import {
  clearAllAnalyticsRateLimits,
} from "../../features/analytics/utils/analytics-rate-limit.utils";

import {
  clearAllAnalyticsRefreshStates,
} from "../../features/analytics/hooks/useAnalyticsRefresh";
import { disconnectRealtime } from "../realtime/realtime-session";

export const registerApplicationSessionCleanup =
  (): (() => void) => {
    const unregisterRateLimits =
      registerSessionCleanup(() => {
        clearAllAnalyticsRateLimits();
      });

    const unregisterRefreshStates =
      registerSessionCleanup(() => {
        clearAllAnalyticsRefreshStates();
      });
    const unregisterRealtime = registerSessionCleanup(() => {
      disconnectRealtime();
    });

    return () => {
      unregisterRateLimits();

      unregisterRefreshStates();
      unregisterRealtime();
    };
  };
