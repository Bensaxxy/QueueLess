export type ApiErrorCategory =
  | "cancelled"
  | "authentication"
  | "authorization"
  | "validation"
  | "not-found"
  | "conflict"
  | "rate-limit"
  | "offline"
  | "network"
  | "timeout"
  | "server"
  | "unknown";

export interface ApiErrorDetails {
  category: ApiErrorCategory;

  title: string;

  message: string;

  statusCode: number | null;

  code: string | null;

  retryable: boolean;

  retryAfterMs: number | null;
}

export interface ApiErrorResponse {
  success?: boolean;

  message?: string;

  statusCode?: number;

  code?: string;
}
