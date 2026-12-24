import { Router } from "express";

import { getRealtimeHealth } from "./realtime.controller";

const router = Router();

router.get(
  "/health",

  getRealtimeHealth,
);

export default router;
