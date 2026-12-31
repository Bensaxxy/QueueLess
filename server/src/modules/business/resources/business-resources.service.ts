import { Types } from "mongoose";

import { Queue } from "../../queues/queue.model";
import { Service } from "../../services/service.model";

import { BUSINESS_RESOURCES_CONFIG } from "./business-resources.constants";

import type {
  BusinessResource,
  BusinessResourcesResponse,
  QueueResourceDocument,
  ServiceResourceDocument,
} from "./business-resources.types";

const sortResources = (resources: BusinessResource[]): BusinessResource[] => {
  return resources.sort((first, second) => {
    if (first.isActive !== second.isActive) {
      return first.isActive ? -1 : 1;
    }

    const nameComparison = first.name.localeCompare(second.name, undefined, {
      sensitivity: "base",
      numeric: true,
    });

    if (nameComparison !== 0) {
      return nameComparison;
    }

    return first.id.localeCompare(second.id);
  });
};

const normalizeQueue = (queue: QueueResourceDocument): BusinessResource => {
  return {
    id: queue._id.toString(),

    name: queue.name,

    isActive: !queue.isArchived,
  };
};

const normalizeService = (
  service: ServiceResourceDocument,
): BusinessResource => {
  return {
    id: service._id.toString(),

    name: service.name,

    isActive: service.isActive,
  };
};

export const getBusinessResources = async (
  businessId: string,
  assignedQueueIds?: readonly string[],
  assignedServiceIds?: readonly string[],
): Promise<BusinessResourcesResponse> => {
  const businessObjectId = new Types.ObjectId(businessId);

  const [queues, services] = await Promise.all([
    Queue.find({
      businessId: businessObjectId,
      ...(assignedQueueIds ? { _id: { $in: assignedQueueIds.map((id) => new Types.ObjectId(id)) } } : {}),
    })
      .select("_id name isArchived")
      .maxTimeMS(BUSINESS_RESOURCES_CONFIG.QUERY_TIMEOUT_MS)
      .lean<QueueResourceDocument[]>()
      .exec(),

    Service.find({
      businessId: businessObjectId,
      ...(assignedServiceIds ? { _id: { $in: assignedServiceIds.map((id) => new Types.ObjectId(id)) } } : {}),
    })
      .select("_id name isActive")
      .maxTimeMS(BUSINESS_RESOURCES_CONFIG.QUERY_TIMEOUT_MS)
      .lean<ServiceResourceDocument[]>()
      .exec(),
  ]);

  return {
    queues: sortResources(queues.map(normalizeQueue)),

    services: sortResources(services.map(normalizeService)),

    generatedAt: new Date().toISOString(),
  };
};
