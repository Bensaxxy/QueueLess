import axios from "axios";

import { BUSINESS_RESOURCE_LABELS } from "../constants/business-resources.constants";

import type {
  BusinessResource,
  BusinessResourceType,
  BusinessResourceOption,
  BusinessResourceGroups,
} from "../types/business-resources.types";

export const isBusinessResourceAccessDenied = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  return error.response?.status === 401 || error.response?.status === 403;
};

export const isBusinessResourceRateLimited = (error: unknown): boolean => {
  return axios.isAxiosError(error) && error.response?.status === 429;
};

export const createBusinessResourceOptions = (
  resources: readonly BusinessResource[],

  type: BusinessResourceType,
): BusinessResourceOption[] => {
  const labels = BUSINESS_RESOURCE_LABELS[type];

  const uniqueResources = new Map<string, BusinessResourceOption>();

  resources.forEach((resource) => {
    const id = resource.id.trim().toLowerCase();

    if (!id) {
      return;
    }

    const name = resource.name.trim() || `Unnamed ${type}`;

    uniqueResources.set(id, {
      id,

      name,

      isActive: resource.isActive,

      value: id,

      label: resource.isActive ? name : `${name} (${labels.inactiveSuffix})`,
    });
  });

  return [...uniqueResources.values()].sort((first, second) => {
    if (first.isActive !== second.isActive) {
      return first.isActive ? -1 : 1;
    }

    return (
      first.name.localeCompare(second.name, undefined, {
        sensitivity: "base",
        numeric: true,
      }) || first.id.localeCompare(second.id)
    );
  });
};

export const groupBusinessResourceOptions = (
  options: readonly BusinessResourceOption[],
): BusinessResourceGroups => {
  return {
    active: options.filter((option) => option.isActive),

    inactive: options.filter((option) => !option.isActive),
  };
};

export const findBusinessResource = (
  options: readonly BusinessResourceOption[],

  resourceId?: string | null,
): BusinessResourceOption | undefined => {
  if (!resourceId) {
    return undefined;
  }

  return options.find((option) => option.id === resourceId.toLowerCase());
};

export const isBusinessResourceMissing = (
  options: readonly BusinessResourceOption[],

  resourceId: string | null | undefined,

  isComplete: boolean,
): boolean => {
  if (!resourceId || !isComplete) {
    return false;
  }

  return !findBusinessResource(options, resourceId);
};
