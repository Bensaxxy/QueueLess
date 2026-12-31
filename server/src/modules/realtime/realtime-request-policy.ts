import type { IncomingMessage } from "node:http";

import { AUTH_COOKIES } from "../auth/auth.constants";

type RealtimeRequest = Pick<IncomingMessage, "headers" | "method" | "url">;

const normalizeRequestOrigin = (origin: string): string | null => {
  try {
    const parsed = new URL(origin);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.origin;
  } catch {
    return null;
  }
};

const hasAccessCookie = (cookieHeader: string | undefined): boolean =>
  (cookieHeader ?? "")
    .split(";")
    .some((entry) => entry.trim().startsWith(`${AUTH_COOKIES.ACCESS_TOKEN}=`));

/**
 * Engine.IO's initial same-origin polling GET can omit the Origin header.
 * It only allocates a transport session; Socket.IO authentication still runs
 * before the namespace connection is accepted. Cross-origin browser requests
 * include Origin and must match the configured allowlist.
 */
export const isRealtimeRequestAllowed = (
  request: RealtimeRequest,
  allowedOrigins: ReadonlySet<string>,
): boolean => {
  const origin = request.headers.origin;

  if (origin) {
    const normalizedOrigin = normalizeRequestOrigin(origin);

    return normalizedOrigin !== null && allowedOrigins.has(normalizedOrigin);
  }

  if (!hasAccessCookie(request.headers.cookie)) {
    return true;
  }

  const url = new URL(request.url ?? "/", "http://localhost");
  const isInitialPollingHandshake =
    request.method === "GET" &&
    url.searchParams.get("transport") === "polling" &&
    !url.searchParams.has("sid");

  return isInitialPollingHandshake;
};
