import {
  Router,
  type Request,
  type RequestHandler,
} from "express";

import {
  createCustomersController,
} from "./customers.controller";

interface CustomersRouterOptions {
  authenticate: RequestHandler;

  authorizeBusiness: RequestHandler;

  resolveBusinessId: (
    request: Request,
  ) => Promise<string>;
}

export const createCustomersRouter = ({
  authenticate,

  authorizeBusiness,

  resolveBusinessId,
}: CustomersRouterOptions) => {
  const router = Router();

  router.use(authenticate);

  router.use(authorizeBusiness);

  router.get(
    "/",
    createCustomersController(
      resolveBusinessId,
    ),
  );

  return router;
};
