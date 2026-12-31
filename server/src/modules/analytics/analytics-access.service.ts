import { Types } from "mongoose";

import { Business } from "../businesses/business.model";

import { Queue } from "../queues/queue.model";

import { Service } from "../services/service.model";

import { Ticket } from "../tickets/ticket.model";

import { ApiError } from "../../utils/api-error";

import { ANALYTICS_CONFIG, ANALYTICS_ERROR_CODES } from "./analytics.constants";

import type { AnalyticsAggregationScope } from "./analytics.types";

import type { AnalyticsPerformanceResource } from "./analytics-performance.types";

import type {
  AnalyticsAccessContext,
  AnalyticsAuthorizedBusiness,
  AnalyticsAuthorizedQueue,
  AnalyticsAuthorizedService,
  AnalyticsResourceFilters,
} from "./analytics-access.types";
import { getBusinessAccessForUser } from "../team/team.service";

// --------------------------------------------------
// Resource projection fields
// --------------------------------------------------

const BUSINESS_PROJECTION = {
  _id: 1,

  name: 1,

  timezone: 1,
} as const;

const QUEUE_PROJECTION = {
  _id: 1,

  businessId: 1,

  name: 1,

  status: 1,

  isActive: 1,

  serviceIds: 1,
} as const;

const SERVICE_PROJECTION = {
  _id: 1,

  businessId: 1,

  name: 1,

  isActive: 1,
} as const;

// --------------------------------------------------
// Object ID validation
// --------------------------------------------------

const isValidResourceId = (value: unknown): value is string => {
  return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
};

// --------------------------------------------------
// Analytics resource errors
// --------------------------------------------------

const createBusinessNotFoundError = () =>
  new ApiError(
    404,

    "An active business could not be found.",

    [],

    ANALYTICS_ERROR_CODES.BUSINESS_NOT_FOUND,
  );

const createQueueNotFoundError = () =>
  new ApiError(
    404,

    "The selected queue could not be found.",

    [],

    ANALYTICS_ERROR_CODES.QUEUE_NOT_FOUND,
  );

const createServiceNotFoundError = () =>
  new ApiError(
    404,

    "The selected service could not be found.",

    [],

    ANALYTICS_ERROR_CODES.SERVICE_NOT_FOUND,
  );

// --------------------------------------------------
// Resolve authenticated business
// --------------------------------------------------

export const getAuthorizedAnalyticsBusiness = async (
  userId: string,
): Promise<AnalyticsAuthorizedBusiness> => {
  if (!isValidResourceId(userId)) {
    throw new ApiError(
      401,

      "Authentication is required.",
    );
  }

  const access = await getBusinessAccessForUser(userId);
  const business = await Business.findById(access.business._id)
    .select(BUSINESS_PROJECTION)
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .lean<AnalyticsAuthorizedBusiness>()
    .exec();

  if (!business) {
    throw createBusinessNotFoundError();
  }

  return business;
};

// --------------------------------------------------
// Resolve authorized queue
// --------------------------------------------------

export const getAuthorizedAnalyticsQueue = async (
  businessId: Types.ObjectId,

  queueId: string,
): Promise<AnalyticsAuthorizedQueue> => {
  if (!isValidResourceId(queueId)) {
    throw createQueueNotFoundError();
  }

  const queue = await Queue.findOne({
    _id: new Types.ObjectId(queueId),

    businessId,
  })
    .select(QUEUE_PROJECTION)
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .lean<AnalyticsAuthorizedQueue>()
    .exec();

  if (!queue) {
    throw createQueueNotFoundError();
  }

  return queue;
};

// --------------------------------------------------
// Resolve authorized service
// --------------------------------------------------

export const getAuthorizedAnalyticsService = async (
  businessId: Types.ObjectId,

  serviceId: string,
): Promise<AnalyticsAuthorizedService> => {
  if (!isValidResourceId(serviceId)) {
    throw createServiceNotFoundError();
  }

  const service = await Service.findOne({
    _id: new Types.ObjectId(serviceId),

    businessId,
  })
    .select(SERVICE_PROJECTION)
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .lean<AnalyticsAuthorizedService>()
    .exec();

  if (!service) {
    throw createServiceNotFoundError();
  }

  return service;
};

// --------------------------------------------------
// Create authorized aggregation scope
// --------------------------------------------------

export const createAuthorizedAnalyticsScope = (
  business: AnalyticsAuthorizedBusiness,

  queue: AnalyticsAuthorizedQueue | null,

  service: AnalyticsAuthorizedService | null,
): AnalyticsAggregationScope => {
  return {
    businessId: business._id,

    ...(queue
      ? {
          queueId: queue._id,
        }
      : {}),

    ...(service
      ? {
          serviceId: service._id,
        }
      : {}),
  };
};

// --------------------------------------------------
// Resolve complete analytics access context
// --------------------------------------------------

export const resolveAnalyticsAccess = async (
  userId: string,

  filters: AnalyticsResourceFilters = {},
): Promise<AnalyticsAccessContext> => {
  // Resolve the authenticated user's business.

  const business = await getAuthorizedAnalyticsBusiness(userId);

  // Independently verify optional resource filters.

  const [queue, service] = await Promise.all([
    filters.queueId !== undefined
      ? getAuthorizedAnalyticsQueue(
          business._id,

          filters.queueId,
        )
      : Promise.resolve(null),

    filters.serviceId !== undefined
      ? getAuthorizedAnalyticsService(
          business._id,

          filters.serviceId,
        )
      : Promise.resolve(null),
  ]);

  // Construct the authorized MongoDB scope.

  const scope = createAuthorizedAnalyticsScope(
    business,

    queue,

    service,
  );

  return {
    business,

    queue,

    service,

    scope,
  };
};

// --------------------------------------------------
// Retrieve historically associated queue identifiers
// --------------------------------------------------

const getHistoricalQueueIds = async (
  businessId: Types.ObjectId,

  serviceId: Types.ObjectId,
): Promise<Types.ObjectId[]> => {
  return Ticket.distinct(
    "queueId",

    {
      businessId,

      serviceId,
    },
  )
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .exec();
};

// --------------------------------------------------
// Retrieve historically associated service identifiers
// --------------------------------------------------

const getHistoricalServiceIds = async (
  businessId: Types.ObjectId,

  queueId: Types.ObjectId,
): Promise<Types.ObjectId[]> => {
  return Ticket.distinct(
    "serviceId",

    {
      businessId,

      queueId,
    },
  )
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .exec();
};

// --------------------------------------------------
// Retrieve authorized queue performance resources
// --------------------------------------------------

export const getAnalyticsQueueResources = async (
  context: AnalyticsAccessContext,
): Promise<AnalyticsPerformanceResource[]> => {
  const {
    business,

    queue,

    service,
  } = context;

  // A specific queue has already been authorized.

  if (queue) {
    return [
      {
        id: queue._id.toString(),

        name: queue.name,

        isActive: queue.isActive,
      },
    ];
  }

  // When filtering by service, include queues that
  // currently offer the service or offered it
  // historically.

  const historicalQueueIds = service
    ? await getHistoricalQueueIds(
        business._id,

        service._id,
      )
    : [];

  const queues = await Queue.find({
    businessId: business._id,

    ...(service
      ? {
          $or: [
            {
              serviceIds: service._id,
            },

            {
              _id: {
                $in: historicalQueueIds,
              },
            },
          ],
        }
      : {}),
  })
    .select({
      _id: 1,

      name: 1,

      isActive: 1,
    })
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .lean()
    .exec();

  return queues.map((item) => ({
    id: item._id.toString(),

    name: item.name,

    isActive: item.isActive,
  }));
};

// --------------------------------------------------
// Retrieve authorized service performance resources
// --------------------------------------------------

export const getAnalyticsServiceResources = async (
  context: AnalyticsAccessContext,
): Promise<AnalyticsPerformanceResource[]> => {
  const {
    business,

    queue,

    service,
  } = context;

  // A specific service has already been authorized.

  if (service) {
    return [
      {
        id: service._id.toString(),

        name: service.name,

        isActive: service.isActive,
      },
    ];
  }

  // Include current queue service assignments
  // and historically associated services.

  const historicalServiceIds = queue
    ? await getHistoricalServiceIds(
        business._id,

        queue._id,
      )
    : [];

  const associatedServiceIds = queue
    ? [
        ...new Map(
          [...queue.serviceIds, ...historicalServiceIds].map((id) => [
            id.toString(),

            id,
          ]),
        ).values(),
      ]
    : [];

  const services = await Service.find({
    businessId: business._id,

    ...(queue
      ? {
          _id: {
            $in: associatedServiceIds,
          },
        }
      : {}),
  })
    .select({
      _id: 1,

      name: 1,

      isActive: 1,
    })
    .maxTimeMS(ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS)
    .lean()
    .exec();

  return services.map((item) => ({
    id: item._id.toString(),

    name: item.name,

    isActive: item.isActive,
  }));
};
