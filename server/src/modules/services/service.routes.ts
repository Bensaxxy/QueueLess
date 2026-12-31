
import { Router } from "express";

import {
  authenticate,
} from "../../middleware/auth.middleware";

import { requireBusinessPermission } from "../../middleware/business-permission.middleware";
import { TEAM_PERMISSIONS } from "../team/team.constants";

import {
  asyncHandler,
} from "../../utils/async-handler";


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
  requireBusinessPermission(TEAM_PERMISSIONS.SERVICES_CREATE),

  asyncHandler(
    createServiceController
  )
);

// Retrieve all business services.

router.get(
  "/",
  requireBusinessPermission(TEAM_PERMISSIONS.SERVICES_READ),

  asyncHandler(
    listServicesController
  )
);

// Retrieve a single service.

router.get(
  "/:serviceId",
  requireBusinessPermission(TEAM_PERMISSIONS.SERVICES_READ, "service"),

  asyncHandler(
    getServiceController
  )
);

// Update service information.

router.patch(
  "/:serviceId",
  requireBusinessPermission(TEAM_PERMISSIONS.SERVICES_UPDATE, "service"),

  asyncHandler(
    updateServiceController
  )
);

// Update service availability.

router.patch(
  "/:serviceId/status",
  requireBusinessPermission(TEAM_PERMISSIONS.SERVICES_STATUS_MANAGE, "service"),

  asyncHandler(
    updateServiceStatusController
  )
);

export default router;
