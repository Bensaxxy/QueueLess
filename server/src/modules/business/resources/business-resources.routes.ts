import { Router, type Request, type RequestHandler } from "express";

import { createBusinessResourcesController } from "./business-resources.controller";

interface BusinessResourcesRouterOptions {
  authenticate: RequestHandler;

  authorizeBusiness: RequestHandler | RequestHandler[];

  resolveBusinessId: (request: Request) => Promise<string>;
}

export const createBusinessResourcesRouter = ({
  authenticate,
  authorizeBusiness,
  resolveBusinessId,
}: BusinessResourcesRouterOptions) => {
  const router = Router();

  router.get(
    "/",

    authenticate,

    ...(Array.isArray(authorizeBusiness) ? authorizeBusiness : [authorizeBusiness]),

    createBusinessResourcesController(resolveBusinessId),
  );

  return router;
};
