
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

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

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

const useServiceCache = () => {
  const queryClient = useQueryClient();

  const { data: business } = useBusiness();

  const userId = useAuthStore(
    (state) => state.user?.id
  );

  const businessId = business?.id;

  const synchronizeService = async (
    service: Service,
    event:
      | "service.created"
      | "service.updated"
      | "service.deactivated"
      | "service.activated",
  ) => {
    const session = captureSession();

    if (
      !businessId ||
      !userId ||
      !session ||
      session.identity.userId !== userId ||
      service.businessId !== businessId ||
      useAuthStore.getState().user?.id !== userId
    ) {
      return;
    }

    queryClient.setQueryData(
      SERVICE_QUERY_KEYS.detail(
        businessId,
        service.id
      ),
      service
    );

    await queryClient.invalidateQueries({
      queryKey:
        SERVICE_QUERY_KEYS.lists(businessId),
    });

    if (!isCurrentSession(session.identity)) {
      return;
    }

    scheduleBusinessCacheSync(queryClient, {
      businessId: service.businessId,
      resourceId: service.id,
      event,
      sessionIdentity: session.identity,
    });
  };

  return {
    synchronizeService,
  };
};

export const useCreateService = () => {
  const { synchronizeService } =
    useServiceCache();

  return useMutation({
    mutationFn: createService,

    retry: false,

    onSuccess: (service) =>
      synchronizeService(service, "service.created"),
  });
};

export const useUpdateService = () => {
  const { synchronizeService } =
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

    onSuccess: (service) =>
      synchronizeService(service, "service.updated"),
  });
};

export const useUpdateServiceStatus = () => {
  const { synchronizeService } =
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

    onSuccess: (service) =>
      synchronizeService(
        service,
        service.isActive ? "service.activated" : "service.deactivated",
      ),
  });
};
