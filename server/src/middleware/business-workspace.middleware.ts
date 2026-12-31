import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { ApiError } from "../utils/api-error";
import { runInBusinessWorkspace } from "../modules/team/business-workspace-context";

export const businessWorkspaceContext: RequestHandler = (req, _res, next) => {
  const businessId = req.get("x-business-id");
  if (!businessId) {
    next();
    return;
  }
  if (!Types.ObjectId.isValid(businessId)) {
    next(new ApiError(400, "Invalid business identifier.", [], "INVALID_BUSINESS_ID"));
    return;
  }
  runInBusinessWorkspace(businessId, () => next());
};
