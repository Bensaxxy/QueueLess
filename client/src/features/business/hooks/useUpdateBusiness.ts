
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import {
  BUSINESS_QUERY_KEYS,
} from "../constants/business.constants";

import {
  updateMyBusiness,
} from "../services/business.service";

export const useUpdateBusiness = () => {
  const queryClient = useQueryClient();

  const userId = useAuthStore(
    (state) => state.user?.id
  );

  return useMutation({
    mutationFn: updateMyBusiness,

    retry: false,

    onSuccess: async (business) => {
      if (
        !userId ||
        useAuthStore.getState().user?.id !== userId ||
        business.ownerId !== userId
      ) {
        return;
      }

      const queryKey = [
        ...BUSINESS_QUERY_KEYS.me(),
        userId,
      ];

      await queryClient.cancelQueries({
        queryKey,
      });

      if (
        useAuthStore.getState().user?.id !== userId
      ) {
        return;
      }

      queryClient.setQueryData(
        queryKey,
        business
      );
    },
  });
};
