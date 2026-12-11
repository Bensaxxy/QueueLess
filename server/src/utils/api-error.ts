export class ApiError extends Error {
  public readonly statusCode: number;

  public readonly errors: unknown[];

  public readonly code?: string;

  constructor(
    statusCode: number,
    message: string,
    errors: unknown[] = [],
    code?: string,
  ) {
    super(message);

    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}
