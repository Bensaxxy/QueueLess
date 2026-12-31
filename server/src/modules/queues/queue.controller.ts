
import type {
  Request,
  Response,
} from "express";

import { QueueStatus } from "../../types/enums";

import { ApiError } from "../../utils/api-error";

import { ApiResponse } from "../../utils/api-response";

import {
  createQueue,
  getQueues,
  getQueueById,
  updateQueue,
  updateQueueStatus,
  updateQueueArchiveStatus,
} from "./queue.service";

import {
  queueParamsSchema,
  queueListQuerySchema,
  type CreateQueueInput,
  type UpdateQueueInput,
  type UpdateQueueStatusInput,
  type UpdateQueueArchiveInput,
} from "./queue.validation";

import {
  QUEUE_MESSAGES,
} from "./queue.constants";
import { recordBusinessAudit } from "../team/team.service";

const auditQueueAction = (req: Request, businessId: string, queueId: string, action: string, metadata: Record<string, unknown> = {}): void => {
  const actorId = req.user?.userId;
  if (!actorId) return;
  void recordBusinessAudit(actorId, businessId, action, "queue", queueId, metadata, req.get("x-request-id")?.slice(0, 100)).catch(() => undefined);
};

const getOwnerId = (
  req: Request
): string => {
  if (!req.user?.userId) {
    throw new ApiError(
      401,
      "Authentication required."
    );
  }

  return req.user.userId;
};

export const createQueueController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const ownerId = getOwnerId(req);

    const input =
      req.body as CreateQueueInput;

    const queue = await createQueue(
      ownerId,
      input
    );
    auditQueueAction(req, queue.businessId, queue.id, "queue.created", { name: queue.name });

    res.status(201).json(
      new ApiResponse(
        201,
        QUEUE_MESSAGES.CREATED,
        queue
      )
    );
  };

export const getQueuesController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const ownerId = getOwnerId(req);

    const query =
      queueListQuerySchema.parse(
        req.query
      );

    const result = await getQueues(
      ownerId,
      query
    );

    res.status(200).json(
      new ApiResponse(
        200,
        QUEUE_MESSAGES.LIST_FETCHED,
        result
      )
    );
  };

export const getQueueController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const ownerId = getOwnerId(req);

    const { queueId } =
      queueParamsSchema.parse(
        req.params
      );

    const queue = await getQueueById(
      ownerId,
      queueId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        QUEUE_MESSAGES.FETCHED,
        queue
      )
    );
  };

export const updateQueueController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const ownerId = getOwnerId(req);

    const { queueId } =
      queueParamsSchema.parse(
        req.params
      );

    const input =
      req.body as UpdateQueueInput;

    const queue = await updateQueue(
      ownerId,
      queueId,
      input
    );
    auditQueueAction(req, queue.businessId, queue.id, "queue.updated", { name: queue.name });

    res.status(200).json(
      new ApiResponse(
        200,
        QUEUE_MESSAGES.UPDATED,
        queue
      )
    );
  };

export const updateQueueStatusController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const ownerId = getOwnerId(req);

    const { queueId } =
      queueParamsSchema.parse(
        req.params
      );

    const { status } =
      req.body as UpdateQueueStatusInput;

    const queue = await updateQueueStatus(
      ownerId,
      queueId,
      status
    );
    auditQueueAction(req, queue.businessId, queue.id, "queue.status_changed", { status });

    const messages = {
      [QueueStatus.OPEN]:
        QUEUE_MESSAGES.OPENED,

      [QueueStatus.PAUSED]:
        QUEUE_MESSAGES.PAUSED,

      [QueueStatus.CLOSED]:
        QUEUE_MESSAGES.CLOSED,
    };

    res.status(200).json(
      new ApiResponse(
        200,
        messages[status],
        queue
      )
    );
  };

export const updateQueueArchiveController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const ownerId = getOwnerId(req);

    const { queueId } =
      queueParamsSchema.parse(
        req.params
      );

    const { isArchived } =
      req.body as UpdateQueueArchiveInput;

    const queue =
      await updateQueueArchiveStatus(
        ownerId,
        queueId,
        isArchived
      );
    auditQueueAction(req, queue.businessId, queue.id, isArchived ? "queue.archived" : "queue.restored", { isArchived });

    res.status(200).json(
      new ApiResponse(
        200,

        isArchived
          ? QUEUE_MESSAGES.ARCHIVED
          : QUEUE_MESSAGES.RESTORED,

        queue
      )
    );
  };
