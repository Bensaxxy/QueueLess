import { Router } from "express";

import { getHealth, getReadiness } from "../controllers/health.controller";

import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.get("/", getHealth);

router.get("/ready", asyncHandler(getReadiness));

export default router;
