import { useMemo } from "react";

import type { AnalyticsResourceOption } from "../types/analytics.types";

// --------------------------------------------------
// Resource source contract
// --------------------------------------------------

export interface AnalyticsResourceSource {
  id: string;
  name: string;
  isActive: boolean;
}

// --------------------------------------------------
// Analytics resource filter option
// --------------------------------------------------

export interface AnalyticsResourceFilterOption extends AnalyticsResourceOption {
  label: string;
  value: string;
}

// --------------------------------------------------
// Resource options hook input
// --------------------------------------------------

interface UseAnalyticsResourceOptionsInput {
  queues?: readonly AnalyticsResourceSource[];

  services?: readonly AnalyticsResourceSource[];

  selectedQueueId?: string | null;

  selectedServiceId?: string | null;

  isLoading?: boolean;

  isComplete?: boolean;
}

// --------------------------------------------------
// Empty resource collections
// --------------------------------------------------

const EMPTY_RESOURCES: readonly AnalyticsResourceSource[] = [];

// --------------------------------------------------
// Resource sorting
// --------------------------------------------------

const compareResourceOptions = (
  first: AnalyticsResourceFilterOption,
  second: AnalyticsResourceFilterOption,
): number => {
  // Display active resources first.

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
};

// --------------------------------------------------
// Create resource options
// --------------------------------------------------

const createResourceOptions = (
  resources: readonly AnalyticsResourceSource[],

  inactiveLabel: string,
): AnalyticsResourceFilterOption[] => {
  const resourceMap = new Map<string, AnalyticsResourceFilterOption>();

  for (const resource of resources) {
    const id = resource.id.trim().toLowerCase();

    if (!id) {
      continue;
    }

    const name = resource.name.trim() || "Unnamed resource";

    resourceMap.set(id, {
      id,
      name,

      value: id,

      isActive: resource.isActive,

      label: resource.isActive ? name : `${name} (${inactiveLabel})`,
    });
  }

  return Array.from(resourceMap.values()).sort(compareResourceOptions);
};

// --------------------------------------------------
// Analytics resource options hook
// --------------------------------------------------

export const useAnalyticsResourceOptions = (
  input: UseAnalyticsResourceOptionsInput,
) => {
  const {
    queues = EMPTY_RESOURCES,

    services = EMPTY_RESOURCES,

    selectedQueueId = null,

    selectedServiceId = null,

    isLoading = false,

    isComplete = false,
  } = input;

  // ------------------------------------------------
  // Queue filter options
  // ------------------------------------------------

  const queueOptions = useMemo(
    () => createResourceOptions(queues, "Archived"),
    [queues],
  );

  // ------------------------------------------------
  // Service filter options
  // ------------------------------------------------

  const serviceOptions = useMemo(
    () => createResourceOptions(services, "Inactive"),
    [services],
  );

  // ------------------------------------------------
  // Selected queue
  // ------------------------------------------------

  const selectedQueue = useMemo(
    () =>
      queueOptions.find(
        (queue) => queue.id === selectedQueueId?.toLowerCase(),
      ) ?? null,
    [queueOptions, selectedQueueId],
  );

  // ------------------------------------------------
  // Selected service
  // ------------------------------------------------

  const selectedService = useMemo(
    () =>
      serviceOptions.find(
        (service) => service.id === selectedServiceId?.toLowerCase(),
      ) ?? null,
    [serviceOptions, selectedServiceId],
  );

  // ------------------------------------------------
  // Missing resource detection
  // ------------------------------------------------

  const isSelectedQueueMissing =
    isComplete &&
    !isLoading &&
    Boolean(selectedQueueId) &&
    selectedQueue === null;

  const isSelectedServiceMissing =
    isComplete &&
    !isLoading &&
    Boolean(selectedServiceId) &&
    selectedService === null;

  // ------------------------------------------------
  // Resource availability
  // ------------------------------------------------

  const hasQueues = queueOptions.length > 0;

  const hasServices = serviceOptions.length > 0;

  return {
    queueOptions,
    serviceOptions,

    selectedQueue,
    selectedService,

    isSelectedQueueMissing,
    isSelectedServiceMissing,

    hasQueues,
    hasServices,

    isLoading,
    isComplete,

    totalQueues: queueOptions.length,
    totalServices: serviceOptions.length,
  };
};
