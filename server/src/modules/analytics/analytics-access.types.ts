import type { Types } from "mongoose";

import type { QueueStatus } from "../../types/enums";

import type { AnalyticsAggregationScope } from "./analytics.types";

// --------------------------------------------------
// Analytics resource filters
// --------------------------------------------------

export interface AnalyticsResourceFilters {
  queueId?: string;

  serviceId?: string;
}

// --------------------------------------------------
// Authorized business
// --------------------------------------------------

export interface AnalyticsAuthorizedBusiness {
  _id: Types.ObjectId;

  name: string;

  timezone: string;
}

// --------------------------------------------------
// Authorized queue
// --------------------------------------------------

export interface AnalyticsAuthorizedQueue {
  _id: Types.ObjectId;

  businessId: Types.ObjectId;

  name: string;

  status: QueueStatus;

  isActive: boolean;

  serviceIds: Types.ObjectId[];
}

// --------------------------------------------------
// Authorized service
// --------------------------------------------------

export interface AnalyticsAuthorizedService {
  _id: Types.ObjectId;

  businessId: Types.ObjectId;

  name: string;

  isActive: boolean;
}

// --------------------------------------------------
// Authorized analytics context
// --------------------------------------------------

export interface AnalyticsAccessContext {
  business: AnalyticsAuthorizedBusiness;

  queue: AnalyticsAuthorizedQueue | null;

  service: AnalyticsAuthorizedService | null;

  scope: AnalyticsAggregationScope;
}
