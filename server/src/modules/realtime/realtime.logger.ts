import type { RealtimeLogLevel } from "./realtime.types";

type RealtimeLogValue = string | number | boolean | null | undefined;

type RealtimeLogContext = Record<string, RealtimeLogValue>;

const log = (
  level: RealtimeLogLevel,

  message: string,

  context: RealtimeLogContext = {},
): void => {
  if (level === "debug" && process.env.NODE_ENV === "production") {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),

    module: "realtime",

    level,

    message,

    ...context,
  };

  const output = JSON.stringify(entry);

  switch (level) {
    case "error":
      console.error(output);
      break;

    case "warn":
      console.warn(output);
      break;

    case "debug":
      console.debug(output);
      break;

    default:
      console.info(output);
  }
};

export const realtimeLogger = {
  info: (
    message: string,

    context?: RealtimeLogContext,
  ) => {
    log("info", message, context);
  },

  warn: (
    message: string,

    context?: RealtimeLogContext,
  ) => {
    log("warn", message, context);
  },

  error: (
    message: string,

    context?: RealtimeLogContext,
  ) => {
    log("error", message, context);
  },

  debug: (
    message: string,

    context?: RealtimeLogContext,
  ) => {
    log("debug", message, context);
  },
};
