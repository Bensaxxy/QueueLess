import {
  registerSessionCleanup,
} from "./session-cleanup";

import {
  clearAllAnalyticsRateLimits,
} from "../../features/analytics/utils/analytics-rate-limit.utils";

export const registerApplicationSessionCleanup =
  (): (() => void) => {
    const unregisterAnalytics =
      registerSessionCleanup(() => {
        clearAllAnalyticsRateLimits();
      });

    return () => {
      unregisterAnalytics();
    };
  };