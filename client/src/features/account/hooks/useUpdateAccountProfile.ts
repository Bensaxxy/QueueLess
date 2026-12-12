import { useMutation } from "@tanstack/react-query";

import { useAuthStore } from "../../auth/stores/auth.store";

import { updateAccountProfile } from "../services/account.service";

export const useUpdateAccountProfile = () => {
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: updateAccountProfile,

    retry: false,

    gcTime: 0,

    onSuccess: (updatedUser) => {
      const authState = useAuthStore.getState();

      if (
        authState.status !== "authenticated" ||
        !userId ||
        authState.user?.id !== userId ||
        updatedUser.id !== userId
      ) {
        return;
      }

      authState.setUser({
        ...authState.user,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        updatedAt: updatedUser.updatedAt,
      });
    },
  });
};
