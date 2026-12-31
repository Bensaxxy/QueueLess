import { REALTIME_CONFIG, REALTIME_ERROR_CODES } from "./realtime.constants";

import { RealtimeError } from "./realtime.errors";

import type { RealtimeConfiguration } from "./realtime.types";

const configurationError = (message: string): never => {
  throw new RealtimeError(
    message,

    REALTIME_ERROR_CODES.INVALID_CONFIGURATION,
  );
};

const readBoolean = (
  value: string | undefined,

  fallback: boolean,
): boolean => {
  if (value === undefined) {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === "true") {
    return true;
  }

  if (normalized === "false") {
    return false;
  }

  return configurationError("Invalid SOCKET_ENABLED value.");
};

const readInteger = (
  name: string,

  value: string | undefined,

  fallback: number,

  minimum: number,

  maximum: number,
): number => {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) {
    return configurationError(
      `${name} must be an integer between ${minimum} and ${maximum}.`,
    );
  }

  return parsed;
};

const normalizeOrigin = (value: string): string => {
  try {
    const url = new URL(value);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    ) {
      return configurationError(
        "Socket origins must be valid HTTP or HTTPS origins.",
      );
    }

    return url.origin;
  } catch {
    return configurationError("Invalid Socket.IO origin configuration.");
  }
};

const readAllowedOrigins = (value: string | undefined): string[] => {
  const configuredOrigins = (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configuredOrigins.includes("*")) {
    return configurationError("Wildcard Socket.IO origins are not allowed.");
  }

  if (configuredOrigins.length === 0) {
    if (process.env.NODE_ENV === "production") {
      return configurationError(
        "SOCKET_ALLOWED_ORIGINS is required in production.",
      );
    }

    return ["http://localhost:5173"];
  }

  // The same frontend origin is already trusted by the API's CORS and
  // Origin middleware. Include it for Socket.IO too, even when the separate
  // socket list was copied from an older deployment configuration.
  const origins = [...configuredOrigins];
  if (process.env.CLIENT_URL) {
    origins.push(process.env.CLIENT_URL);
  }

  return [...new Set(origins.map(normalizeOrigin))];
};

const readSocketPath = (): string => {
  const path = process.env.SOCKET_PATH ?? REALTIME_CONFIG.DEFAULT_PATH;

  if (!/^\/[a-zA-Z0-9/._-]+$/.test(path)) {
    return configurationError("SOCKET_PATH must be a valid absolute URL path.");
  }

  return path.replace(/\/+$/, "");
};

export const isRealtimeEnabled = (): boolean => {
  return readBoolean(
    process.env.SOCKET_ENABLED,

    REALTIME_CONFIG.DEFAULT_ENABLED,
  );
};

export const getRealtimeConfiguration = (): RealtimeConfiguration => {
  const enabled = isRealtimeEnabled();

  return {
    enabled,

    path: readSocketPath(),

    allowedOrigins: enabled
      ? readAllowedOrigins(process.env.SOCKET_ALLOWED_ORIGINS)
      : [],

    pingInterval: readInteger(
      "SOCKET_PING_INTERVAL_MS",

      process.env.SOCKET_PING_INTERVAL_MS,

      REALTIME_CONFIG.DEFAULT_PING_INTERVAL_MS,

      REALTIME_CONFIG.MIN_TIMEOUT_MS,

      REALTIME_CONFIG.MAX_TIMEOUT_MS,
    ),

    pingTimeout: readInteger(
      "SOCKET_PING_TIMEOUT_MS",

      process.env.SOCKET_PING_TIMEOUT_MS,

      REALTIME_CONFIG.DEFAULT_PING_TIMEOUT_MS,

      REALTIME_CONFIG.MIN_TIMEOUT_MS,

      REALTIME_CONFIG.MAX_TIMEOUT_MS,
    ),

    connectTimeout: readInteger(
      "SOCKET_CONNECT_TIMEOUT_MS",

      process.env.SOCKET_CONNECT_TIMEOUT_MS,

      REALTIME_CONFIG.DEFAULT_CONNECT_TIMEOUT_MS,

      REALTIME_CONFIG.MIN_TIMEOUT_MS,

      REALTIME_CONFIG.MAX_TIMEOUT_MS,
    ),

    maxHttpBufferSize: readInteger(
      "SOCKET_MAX_HTTP_BUFFER_SIZE",

      process.env.SOCKET_MAX_HTTP_BUFFER_SIZE,

      REALTIME_CONFIG.DEFAULT_MAX_HTTP_BUFFER_SIZE,

      REALTIME_CONFIG.MIN_BUFFER_SIZE,

      REALTIME_CONFIG.MAX_BUFFER_SIZE,
    ),
  };
};
