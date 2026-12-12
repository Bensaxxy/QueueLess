import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "../../auth/stores/auth.store";

import {
  uploadBusinessLogo,
  removeBusinessLogo,
} from "../services/branding.service";

import type { BusinessProfile } from "../types/settings.types";

const useRefreshBusinessBranding = () => {
  const queryClient = useQueryClient();

  const userId = useAuthStore((state) => state.user?.id);

  return async (business: BusinessProfile): Promise<void> => {
    const currentUser = useAuthStore.getState().user;

    if (!userId || currentUser?.id !== userId || business.ownerId !== userId) {
      return;
    }

    await queryClient.invalidateQueries({
      refetchType: "active",
    });
  };
};

export const useUploadBusinessLogo = () => {
  const refreshBusiness = useRefreshBusinessBranding();

  return useMutation({
    mutationFn: uploadBusinessLogo,

    retry: false,

    onSuccess: refreshBusiness,
  });
};

export const useRemoveBusinessLogo = () => {
  const refreshBusiness = useRefreshBusinessBranding();

  return useMutation({
    mutationFn: removeBusinessLogo,

    retry: false,

    onSuccess: refreshBusiness,
  });
};
