
import type {
  Request,
  Response,
} from "express";

import {
  ApiResponse,
} from "../../utils/api-response";

import {
  ApiError,
} from "../../utils/api-error";

import {
  SERVICE_MESSAGES,
} from "./service.constants";

import {
  createServiceSchema,
  updateServiceSchema,
  updateServiceStatusSchema,
  serviceParamsSchema,
  listServicesQuerySchema,
} from "./service.validation";

import {
  createService,
  listServices,
  getServiceById,
  updateService,
  updateServiceStatus,
} from "./service.service";
import { recordBusinessAudit } from "../team/team.service";

const auditServiceAction = (request: Request, businessId: string, serviceId: string, action: string, metadata: Record<string, unknown> = {}): void => {
  const actorId = request.user?.userId;
  if (!actorId) return;
  void recordBusinessAudit(actorId, businessId, action, "service", serviceId, metadata, request.get("x-request-id")?.slice(0, 100)).catch(() => undefined);
};

const getAuthenticatedUserId = (
  request: Request
): string => {
  if (!request.user) {
    throw new ApiError(
      401,
      "Authentication is required."
    );
  }

  return request.user.userId;
};

export const createServiceController =
  async (
    request: Request,

    response: Response
  ): Promise<void> => {
    const userId =
      getAuthenticatedUserId(request);

    const input =
      createServiceSchema.parse(
        request.body
      );

    const service = await createService(
      userId,
      input
    );
    auditServiceAction(request, service.businessId, service.id, "service.created", { name: service.name });

    response
      .status(201)
      .json(
        new ApiResponse(
          201,

          SERVICE_MESSAGES.CREATED,

          service
        )
      );
  };

export const listServicesController =
  async (
    request: Request,

    response: Response
  ): Promise<void> => {
    const userId =
      getAuthenticatedUserId(request);

    const query =
      listServicesQuerySchema.parse(
        request.query
      );

    const result = await listServices(
      userId,
      query
    );

    response
      .status(200)
      .json(
        new ApiResponse(
          200,

          SERVICE_MESSAGES.LIST_FETCHED,

          result
        )
      );
  };

export const getServiceController =
  async (
    request: Request,

    response: Response
  ): Promise<void> => {
    const userId =
      getAuthenticatedUserId(request);

    const { serviceId } =
      serviceParamsSchema.parse(
        request.params
      );

    const service = await getServiceById(
      userId,
      serviceId
    );

    response
      .status(200)
      .json(
        new ApiResponse(
          200,

          SERVICE_MESSAGES.FETCHED,

          service
        )
      );
  };

export const updateServiceController =
  async (
    request: Request,

    response: Response
  ): Promise<void> => {
    const userId =
      getAuthenticatedUserId(request);

    const { serviceId } =
      serviceParamsSchema.parse(
        request.params
      );

    const input =
      updateServiceSchema.parse(
        request.body
      );

    const service = await updateService(
      userId,

      serviceId,

      input
    );
    auditServiceAction(request, service.businessId, service.id, "service.updated", { name: service.name });

    response
      .status(200)
      .json(
        new ApiResponse(
          200,

          SERVICE_MESSAGES.UPDATED,

          service
        )
      );
  };

export const updateServiceStatusController =
  async (
    request: Request,

    response: Response
  ): Promise<void> => {
    const userId =
      getAuthenticatedUserId(request);

    const { serviceId } =
      serviceParamsSchema.parse(
        request.params
      );

    const input =
      updateServiceStatusSchema.parse(
        request.body
      );

    const service =
      await updateServiceStatus(
        userId,

        serviceId,

        input
      );
    auditServiceAction(request, service.businessId, service.id, service.isActive ? "service.activated" : "service.deactivated", { isActive: service.isActive });

    const message = service.isActive
      ? SERVICE_MESSAGES.ACTIVATED
      : SERVICE_MESSAGES.DEACTIVATED;

    response
      .status(200)
      .json(
        new ApiResponse(
          200,

          message,

          service
        )
      );
  };
