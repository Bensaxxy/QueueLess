
import { Router } from "express";

import {
  authenticate,
} from "../../middleware/auth.middleware";

import {
  authorize,
} from "../../middleware/authorize.middleware";

import {
  asyncHandler,
} from "../../utils/async-handler";

import {
  UserRole,
} from "../../types/enums";

import {
  createServiceController,
  listServicesController,
  getServiceController,
  updateServiceController,
  updateServiceStatusController,
} from "./service.controller";

const router = Router();

// Protect every service endpoint.

router.use(
  authenticate,

  authorize(UserRole.BUSINESS_OWNER)
);

// Prevent authenticated responses from being cached.

router.use(
  (_request, response, next) => {
    response.setHeader(
      "Cache-Control",
      "no-store"
    );

    next();
  }
);

// Create a service.

router.post(
  "/",

  asyncHandler(
    createServiceController
  )
);

// Retrieve all business services.

router.get(
  "/",

  asyncHandler(
    listServicesController
  )
);

// Retrieve a single service.

router.get(
  "/:serviceId",

  asyncHandler(
    getServiceController
  )
);

// Update service information.

router.patch(
  "/:serviceId",

  asyncHandler(
    updateServiceController
  )
);

// Update service availability.

router.patch(
  "/:serviceId/status",

  asyncHandler(
    updateServiceStatusController
  )
);

export default router;
