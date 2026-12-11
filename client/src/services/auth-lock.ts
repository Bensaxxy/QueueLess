const AUTH_LOCK_NAME = "queueless-auth-refresh";

let operationQueue: Promise<unknown> = Promise.resolve();

export const withAuthLock = <T>(operation: () => Promise<T>): Promise<T> => {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request(AUTH_LOCK_NAME, operation);
  }

  const result = operationQueue.then(operation, operation);

  operationQueue = result.then(
    () => undefined,
    () => undefined,
  );

  return result;
};
