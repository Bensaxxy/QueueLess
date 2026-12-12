
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import {
  updateBusinessSettings,
} from "../services/settings.service";

export const useUpdateBusinessSettings = () => {
  const queryClient = useQueryClient();

  const userId = useAuthStore(
    (state) => state.user?.id
  );

  return useMutation({
    mutationFn: updateBusinessSettings,

    retry: false,

    onSuccess: async (business) => {
      const currentUser =
        useAuthStore.getState().user;

      if (
        !userId ||
        currentUser?.id !== userId ||
        business.ownerId !== userId
      ) {
        return;
      }

      await queryClient.invalidateQueries({
        refetchType: "active",
      });
    },
  });
};
