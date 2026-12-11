import type { Request, Response, NextFunction, RequestHandler } from "express";

import type { ZodType } from "zod";

export const validateBody = (schema: ZodType): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);

      next();
    } catch (error) {
      next(error);
    }
  };
};
