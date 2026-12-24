type RateLimitListener = () => void;

const cooldowns = new Map<string, number>();

const listeners = new Set<RateLimitListener>();

const notifyListeners = (): void => {
  listeners.forEach((listener) => {
    listener();
  });
};

export const subscribeAnalyticsRateLimit = (
  listener: RateLimitListener,
): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getAnalyticsRateLimitUntil = (businessId: string): number => {
  return cooldowns.get(businessId) ?? 0;
};

export const getAnalyticsRateLimitRemaining = (
  businessId: string,
  now = Date.now(),
): number => {
  return Math.max(0, getAnalyticsRateLimitUntil(businessId) - now);
};

export const isAnalyticsRateLimited = (businessId: string): boolean => {
  return getAnalyticsRateLimitRemaining(businessId) > 0;
};

export const registerAnalyticsRateLimit = (
  businessId: string,
  retryAfterMs: number,
): void => {
  if (!businessId || !Number.isFinite(retryAfterMs) || retryAfterMs <= 0) {
    return;
  }

  const currentUntil = getAnalyticsRateLimitUntil(businessId);

  const nextUntil = Math.max(currentUntil, Date.now() + retryAfterMs);

  if (nextUntil === currentUntil) {
    return;
  }

  cooldowns.set(businessId, nextUntil);

  notifyListeners();
};

export const clearAnalyticsRateLimit = (businessId: string): void => {
  if (cooldowns.delete(businessId)) {
    notifyListeners();
  }
};

export const clearExpiredAnalyticsRateLimit = (
  businessId: string,
): boolean => {
  const until = getAnalyticsRateLimitUntil(businessId);

  if (!until || until > Date.now()) {
    return false;
  }

  clearAnalyticsRateLimit(businessId);

  return true;
};

export const clearAllAnalyticsRateLimits = (): void => {
  if (cooldowns.size === 0) {
    return;
  }

  cooldowns.clear();

  notifyListeners();
};
