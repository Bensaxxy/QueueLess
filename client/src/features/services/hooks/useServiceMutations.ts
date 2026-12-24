
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import {
  scheduleBusinessCacheSync,
} from "../../../lib/synchronization/business-cache-sync";

import { invalidateBusinessResources } from "../../business/utils/business-resources-cache.utils";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import type { SessionIdentity } from "../../../lib/session/session.types";

import {
  useBusiness,
} from "../../business/hooks/useBusiness";

import {
  SERVICE_QUERY_KEYS,
} from "../constants/service.constants";

import {
  createService,
  updateService,
  updateServiceStatus,
} from "../services/service.service";

import type {
  Service,
  UpdateServicePayload,
} from "../types/service.types";

interface ServiceMutationContext {
  businessId?: string;

  sessionIdentity?: SessionIdentity;
}

const useServiceCache = () => {
  const queryClient = useQueryClient();

  const { data: business } = useBusiness();

  const businessId = business?.id;

  const captureMutationContext = (): ServiceMutationContext => ({
    businessId,
    sessionIdentity: captureSession()?.identity,
  });

  const synchronizeService = async (
    service: Service,
    event:
      | "service.created"
      | "service.updated"
      | "service.deactivated"
      | "service.activated",
    context?: ServiceMutationContext,
  ) => {
    const originalBusinessId = context?.businessId;
    const sessionIdentity = context?.sessionIdentity;
    const currentUserId = useAuthStore.getState().user?.id;

    if (
      !originalBusinessId ||
      !sessionIdentity ||
      sessionIdentity.userId !== currentUserId ||
      !isCurrentSession(sessionIdentity) ||
      service.businessId !== originalBusinessId
    ) {
      return;
    }

    try {
      queryClient.setQueryData(
        SERVICE_QUERY_KEYS.detail(
          originalBusinessId,
          service.id
        ),
        service
      );

      await queryClient.invalidateQueries({
        queryKey:
          SERVICE_QUERY_KEYS.lists(originalBusinessId),
      });

      if (!isCurrentSession(sessionIdentity)) {
        return;
      }

      try {
        await invalidateBusinessResources(
          queryClient,
          originalBusinessId,
          {
            refetchActive: true,
            sessionIdentity,
          },
        );
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn("[Service resource catalogue refresh]", error);
        }
      }

      if (!isCurrentSession(sessionIdentity)) {
        return;
      }

      scheduleBusinessCacheSync(queryClient, {
        businessId: originalBusinessId,
        resourceId: service.id,
        event,
        sessionIdentity,
      });
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn("[Service mutation cache synchronization]", error);
      }
    }
  };

  return {
    captureMutationContext,
    synchronizeService,
  };
};

export const useCreateService = () => {
  const { captureMutationContext, synchronizeService } =
    useServiceCache();

  return useMutation({
    mutationFn: createService,

    retry: false,

    onMutate: captureMutationContext,

    onSuccess: (service, _payload, context) =>
      synchronizeService(service, "service.created", context),
  });
};

export const useUpdateService = () => {
  const { captureMutationContext, synchronizeService } =
    useServiceCache();

  return useMutation({
    mutationFn: ({
      serviceId,
      payload,
    }: {
      serviceId: string;
      payload: UpdateServicePayload;
    }) =>
      updateService(serviceId, payload),

    retry: false,

    onMutate: captureMutationContext,

    onSuccess: (service, _variables, context) =>
      synchronizeService(service, "service.updated", context),
  });
};

export const useUpdateServiceStatus = () => {
  const { captureMutationContext, synchronizeService } =
    useServiceCache();

  return useMutation({
    mutationFn: ({
      serviceId,
      isActive,
    }: {
      serviceId: string;
      isActive: boolean;
    }) =>
      updateServiceStatus(serviceId, {
        isActive,
      }),

    retry: false,

    onMutate: captureMutationContext,

    onSuccess: (service, _variables, context) =>
      synchronizeService(
        service,
        service.isActive ? "service.activated" : "service.deactivated",
        context,
      ),
  });
};
