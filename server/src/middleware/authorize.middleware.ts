import type { Request, Response, NextFunction, RequestHandler } from "express";

import { ApiError } from "../utils/api-error";

import type { UserRole } from "../types/enums";

import { AUTH_MESSAGES } from "../modules/auth/auth.constants";

export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED));

      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, AUTH_MESSAGES.FORBIDDEN));

      return;
    }

    next();
  };
};
