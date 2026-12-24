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

  authorizeBusinessOwner: RequestHandler;

  resolveBusinessId: (
    request: Request,
  ) => Promise<string>;
}

export const createCustomersRouter = ({
  authenticate,

  authorizeBusinessOwner,

  resolveBusinessId,
}: CustomersRouterOptions) => {
  const router = Router();

  router.use(authenticate);

  router.use(authorizeBusinessOwner);

  router.get(
    "/",
    createCustomersController(
      resolveBusinessId,
    ),
  );

  return router;
};