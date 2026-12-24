// --------------------------------------------------
// Analytics index definition
// --------------------------------------------------

export interface AnalyticsIndexDefinition {
  name: string;

  keys: Record<string, 1 | -1>;
}

// --------------------------------------------------
// Historical analytics indexes
// --------------------------------------------------

export const ANALYTICS_TICKET_INDEXES: readonly AnalyticsIndexDefinition[] = [
  // Customer arrival reporting.

  {
    name: "analytics_business_joined_at",

    keys: {
      businessId: 1,

      joinedAt: 1,
    },
  },

  // Service start and waiting time reporting.

  {
    name: "analytics_business_started_at",

    keys: {
      businessId: 1,

      startedAt: 1,
    },
  },

  // Completion and duration reporting.

  {
    name: "analytics_business_completed_at",

    keys: {
      businessId: 1,

      completedAt: 1,
    },
  },

  // Cancellation reporting.

  {
    name: "analytics_business_cancelled_at",

    keys: {
      businessId: 1,

      cancelledAt: 1,
    },
  },

  // Current customer activity.

  {
    name: "analytics_business_status",

    keys: {
      businessId: 1,

      status: 1,
    },
  },

  // Queue-specific analytics and historical
  // queue-to-service relationships.

  {
    name: "analytics_business_queue_service",

    keys: {
      businessId: 1,

      queueId: 1,

      serviceId: 1,
    },
  },

  // Service-specific analytics and historical
  // service-to-queue relationships.

  {
    name: "analytics_business_service_queue",

    keys: {
      businessId: 1,

      serviceId: 1,

      queueId: 1,
    },
  },
];
