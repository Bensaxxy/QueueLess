import type { Request, Response, NextFunction } from "express";

import { getBusinessResources } from "./business-resources.service";

import { BUSINESS_RESOURCES_MESSAGES } from "./business-resources.constants";

type BusinessResolver = (request: Request) => Promise<string>;

export const createBusinessResourcesController = (
  resolveBusinessId: BusinessResolver,
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const businessId = await resolveBusinessId(req);

      const resources = await getBusinessResources(businessId);

      res.setHeader("Cache-Control", "private, no-store");

      res.status(200).json({
        success: true,

        statusCode: 200,

        message: BUSINESS_RESOURCES_MESSAGES.RETRIEVED,

        data: resources,
      });
    } catch (error) {
      next(error);
    }
  };
};
