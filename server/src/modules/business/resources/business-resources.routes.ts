import { Router, type Request, type RequestHandler } from "express";

import { createBusinessResourcesController } from "./business-resources.controller";

interface BusinessResourcesRouterOptions {
  authenticate: RequestHandler;

  authorizeBusinessOwner: RequestHandler;

  resolveBusinessId: (request: Request) => Promise<string>;
}

export const createBusinessResourcesRouter = ({
  authenticate,
  authorizeBusinessOwner,
  resolveBusinessId,
}: BusinessResourcesRouterOptions) => {
  const router = Router();

  router.get(
    "/",

    authenticate,

    authorizeBusinessOwner,

    createBusinessResourcesController(resolveBusinessId),
  );

  return router;
};
