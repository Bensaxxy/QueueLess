
import mongoose, {
  type Types,
} from "mongoose";

import {
  Business,
} from "../businesses/business.model";

import {
  Service,
  type ServiceDocument,
} from "./service.model";

import {
  SERVICE_MESSAGES,
} from "./service.constants";

import type {
  PublicService,
  ServiceListResponse,
} from "./service.types";

import type {
  CreateServiceInput,
  UpdateServiceInput,
  UpdateServiceStatusInput,
  ListServicesQuery,
} from "./service.validation";

import {
  ApiError,
} from "../../utils/api-error";
import { publishServiceChanged } from "../realtime/events";

// Convert a database document into a public response.

export const toPublicService = (
  service: ServiceDocument
): PublicService => {
  return {
    id: service._id.toString(),

    businessId:
      service.businessId.toString(),

    name: service.name,

    description:
      service.description ?? null,

    estimatedDuration:
      service.estimatedDuration,

    isActive: service.isActive,

    createdAt: service.createdAt,

    updatedAt: service.updatedAt,
  };
};

// Resolve the business belonging to the authenticated user.

const getOwnedBusinessId = async (
  userId: string
): Promise<Types.ObjectId> => {
  const business = await Business
    .findOne({
      ownerId: userId,
    })
    .select("_id isActive");

  if (!business) {
    throw new ApiError(
      404,
      SERVICE_MESSAGES.BUSINESS_NOT_FOUND
    );
  }

  if (!business.isActive) {
    throw new ApiError(
      403,
      SERVICE_MESSAGES.BUSINESS_INACTIVE
    );
  }

  return business._id;
};

// Prevent regex injection when searching.

const escapeRegex = (
  value: string
): string => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// Handle concurrent duplicate service creation or updates.

const handleDuplicateServiceError = (
  error: unknown
): never => {
  if (
    error instanceof
      mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    throw new ApiError(
      409,
      SERVICE_MESSAGES.ALREADY_EXISTS
    );
  }

  throw error;
};

// Create a new service.

export const createService = async (
  userId: string,

  input: CreateServiceInput
): Promise<PublicService> => {
  const businessId =
    await getOwnedBusinessId(userId);

  try {
    const service = await Service.create({
      businessId,

      name: input.name,

      description:
        input.description ?? null,

      estimatedDuration:
        input.estimatedDuration,

      isActive: input.isActive,
    });

    void publishServiceChanged({
      businessId: service.businessId.toString(),
      serviceId: service._id.toString(),
      action: "service.created",
    });

    return toPublicService(service);
  } catch (error) {
    return handleDuplicateServiceError(
      error
    );
  }
};

// Retrieve business services.

export const listServices = async (
  userId: string,

  query: ListServicesQuery
): Promise<ServiceListResponse> => {
  const businessId =
    await getOwnedBusinessId(userId);

  const {
    page,
    limit,
    search,
    status,
    sortBy,
    sortOrder,
  } = query;

  const skip = (page - 1) * limit;

  const filter: {
    businessId: Types.ObjectId;

    isActive?: boolean;

    $or?: Array<{
      name?: RegExp;

      description?: RegExp;
    }>;
  } = {
    businessId,
  };

  if (status === "active") {
    filter.isActive = true;
  }

  if (status === "inactive") {
    filter.isActive = false;
  }

  if (search) {
    const searchPattern = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      {
        name: searchPattern,
      },
      {
        description: searchPattern,
      },
    ];
  }

  const direction: 1 | -1 =
    sortOrder === "asc" ? 1 : -1;

  const sort: Record<string, 1 | -1> = {
    [sortBy]: direction,

    _id: direction,
  };

  const [
    services,
    totalItems,
    totalServices,
    activeServices,
  ] = await Promise.all([
    Service.find(filter)
      .collation({
        locale: "en",
        strength: 2,
      })
      .sort(sort)
      .skip(skip)
      .limit(limit),

    Service.countDocuments(filter),

    Service.countDocuments({
      businessId,
    }),

    Service.countDocuments({
      businessId,

      isActive: true,
    }),
  ]);

  const totalPages = Math.ceil(
    totalItems / limit
  );

  return {
    services: services.map(
      toPublicService
    ),

    pagination: {
      page,

      limit,

      totalItems,

      totalPages,

      hasNextPage:
        page < totalPages,

      hasPreviousPage:
        page > 1,
    },

    summary: {
      total: totalServices,

      active: activeServices,

      inactive:
        totalServices - activeServices,
    },
  };
};

// Retrieve a single service.

export const getServiceById = async (
  userId: string,

  serviceId: string
): Promise<PublicService> => {
  const businessId =
    await getOwnedBusinessId(userId);

  const service = await Service.findOne({
    _id: serviceId,

    businessId,
  });

  if (!service) {
    throw new ApiError(
      404,
      SERVICE_MESSAGES.NOT_FOUND
    );
  }

  return toPublicService(service);
};

// Update service information.

export const updateService = async (
  userId: string,

  serviceId: string,

  input: UpdateServiceInput
): Promise<PublicService> => {
  const businessId =
    await getOwnedBusinessId(userId);

  try {
    const current = await Service.findOne({ _id: serviceId, businessId });
    if (!current) throw new ApiError(404, SERVICE_MESSAGES.NOT_FOUND);
    const changed = Object.entries(input).some(([key, value]) =>
      JSON.stringify(current.get(key) ?? null) !== JSON.stringify(value ?? null),
    );
    if (!changed) return toPublicService(current);

    const service =
      await Service.findOneAndUpdate(
        {
          _id: serviceId,

          businessId,

          updatedAt: current.updatedAt,
        },
        {
          $set: input,
        },
        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!service) {
      const latest = await Service.findOne({ _id: serviceId, businessId });
      if (!latest) throw new ApiError(404, SERVICE_MESSAGES.NOT_FOUND);
      return toPublicService(latest);
    }

    void publishServiceChanged({
      businessId: service.businessId.toString(),
      serviceId: service._id.toString(),
      action: "service.updated",
    });

    return toPublicService(service);
  } catch (error) {
    return handleDuplicateServiceError(
      error
    );
  }
};

// Activate or deactivate a service.

export const updateServiceStatus = async (
  userId: string,

  serviceId: string,

  input: UpdateServiceStatusInput
): Promise<PublicService> => {
  const businessId =
    await getOwnedBusinessId(userId);

  const current = await Service.findOne({ _id: serviceId, businessId });
  if (!current) throw new ApiError(404, SERVICE_MESSAGES.NOT_FOUND);
  if (current.isActive === input.isActive) return toPublicService(current);

  const service =
    await Service.findOneAndUpdate(
      {
        _id: serviceId,

        businessId,

        isActive: current.isActive,
      },
      {
        $set: {
          isActive: input.isActive,
        },
      },
      {
        returnDocument: "after",

        runValidators: true,
      }
    );

  if (!service) {
    const latest = await Service.findOne({ _id: serviceId, businessId });
    if (!latest) throw new ApiError(404, SERVICE_MESSAGES.NOT_FOUND);
    return toPublicService(latest);
  }

  void publishServiceChanged({
    businessId: service.businessId.toString(),
    serviceId: service._id.toString(),
    action: service.isActive ? "service.activated" : "service.deactivated",
  });

  return toPublicService(service);
};
