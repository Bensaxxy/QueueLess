import { REALTIME_ERROR_CODES } from "./realtime.constants";

export type RealtimeErrorCode =
  (typeof REALTIME_ERROR_CODES)[keyof typeof REALTIME_ERROR_CODES];

export class RealtimeError extends Error {
  public readonly code: RealtimeErrorCode;

  constructor(
    message: string,

    code: RealtimeErrorCode,
  ) {
    super(message);

    this.name = "RealtimeError";

    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
