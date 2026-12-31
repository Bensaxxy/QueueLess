import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  customerListQuerySchema,
} from "./customers.validation";

import {
  getBusinessCustomers,
} from "./customers.service";

export const createCustomersController = (
  resolveBusinessId: (
    request: Request,
  ) => Promise<string>,
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const validation =
        customerListQuerySchema.safeParse(
          req.query,
        );

      if (!validation.success) {
        res.status(400).json({
          success: false,

          statusCode: 400,

          message:
            "Invalid customer list filters.",

          errors:
            validation.error.issues.map(
              (issue) => ({
                field:
                  issue.path.join("."),

                message:
                  issue.message,
              }),
            ),
        });

        return;
      }

      const businessId =
        await resolveBusinessId(req);

      const data =
        await getBusinessCustomers(
          businessId,
          validation.data,
          req.businessAccess,
        );

      res.setHeader(
        "Cache-Control",
        "private, no-store",
      );

      res.status(200).json({
        success: true,

        statusCode: 200,

        message:
          "Customer records retrieved successfully.",

        data,
      });
    } catch (error) {
      next(error);
    }
  };
};
