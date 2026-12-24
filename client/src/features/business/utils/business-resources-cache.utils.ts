import type { QueryClient } from "@tanstack/react-query";

import { BUSINESS_RESOURCE_QUERY_KEYS } from "../constants/business-resources.constants";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import type { SessionIdentity } from "../../../lib/session/session.types";

interface ResourceInvalidationOptions {
  refetchActive?: boolean;

  sessionIdentity?: SessionIdentity;
}

export const invalidateBusinessResources = async (
  queryClient: QueryClient,

  businessId: string,

  options: ResourceInvalidationOptions = {},
): Promise<boolean> => {
  if (!businessId) {
    return false;
  }

  const identity = options.sessionIdentity ?? captureSession()?.identity;

  if (!identity || !isCurrentSession(identity)) {
    return false;
  }

  const queryKey = BUSINESS_RESOURCE_QUERY_KEYS.business(businessId);

  await queryClient.cancelQueries(
    {
      queryKey,
    },
    {
      revert: true,
    },
  );

  if (!isCurrentSession(identity)) {
    return false;
  }

  await queryClient.invalidateQueries({
    queryKey,

    refetchType: "none",
  });

  if (!isCurrentSession(identity)) {
    return false;
  }

  if (options.refetchActive) {
    await queryClient.refetchQueries(
      {
        queryKey,

        type: "active",
      },
      {
        cancelRefetch: false,
      },
    );
  }

  return isCurrentSession(identity);
};

export const removeBusinessResources = (
  queryClient: QueryClient,

  businessId: string,
): void => {
  queryClient.removeQueries({
    queryKey: BUSINESS_RESOURCE_QUERY_KEYS.business(businessId),
  });
};

export const removeAllBusinessResources = (queryClient: QueryClient): void => {
  queryClient.removeQueries({
    queryKey: BUSINESS_RESOURCE_QUERY_KEYS.all,
  });
};
