
import type {
  Request,
  Response,
} from "express";

import { ApiResponse } from "../../utils/api-response";

import { getPublicQueue } from "./public-queue.service";

import { publicQueueParamsSchema } from "./public-queue.validation";

export const getPublicQueueController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const params =
      publicQueueParamsSchema.parse(
        req.params
      );

    const result = await getPublicQueue(
      params.businessSlug,
      params.queueSlug
    );

    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Queue retrieved successfully.",
        result
      )
    );
  };
