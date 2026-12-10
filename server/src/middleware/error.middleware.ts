import type { Request, Response, NextFunction } from "express";

import mongoose from "mongoose";
import { ZodError } from "zod";

import { ApiError } from "../utils/api-error";
import { env } from "../config/env";

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let statusCode = 500;
  let message = "Internal server error";
  let errors: unknown[] = [];

  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";

    errors = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Database validation failed";

    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid value for ${error.path}`;
  } else if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    statusCode = 409;
    message = "A record with these details already exists";

    const keyPattern = error.keyPattern ?? {};

    errors = Object.keys(keyPattern).map((field) => ({
      field,
      message: `${field} must be unique`,
    }));
  } else if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    statusCode = 400;
    message = "Invalid JSON request body";
  } else if (
    error instanceof Error &&
    "status" in error &&
    error.status === 413
  ) {
    statusCode = 413;
    message = "Request body is too large";
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    ...(env.NODE_ENV === "development" &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};
