import { SESSION_CONFIG } from "./session.constants";

const encodeKeyPart = (value: string): string => {
  return encodeURIComponent(value);
};

export const createExecutionRecoveryKey = (
  userId: string,

  businessId: string,

  queueId: string,
): string => {
  return [
    SESSION_CONFIG.RECOVERY_STORAGE_PREFIX,

    "v2",

    encodeKeyPart(userId),

    encodeKeyPart(businessId),

    encodeKeyPart(queueId),
  ].join(":");
};

export const getUserRecoveryPrefix = (userId: string): string => {
  return [
    SESSION_CONFIG.RECOVERY_STORAGE_PREFIX,

    "v2",

    encodeKeyPart(userId),

    "",
  ].join(":");
};

export const clearUserExecutionRecovery = (userId: string): number => {
  if (typeof window === "undefined") {
    return 0;
  }

  const prefix = getUserRecoveryPrefix(userId);

  let removedCount = 0;

  try {
    const storage = window.localStorage;

    const matchingKeys: string[] = [];

    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);

      if (key?.startsWith(prefix)) {
        matchingKeys.push(key);
      }
    }

    matchingKeys.forEach((key) => {
      storage.removeItem(key);

      removedCount += 1;
    });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[Execution recovery cleanup]", error);
    }
  }

  return removedCount;
};
