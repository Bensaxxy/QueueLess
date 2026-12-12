
import {
  useMutation,
} from "@tanstack/react-query";

import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import {
  uploadAccountAvatar,
  removeAccountAvatar,
} from "../services/avatar.service";

import type {
  AccountProfile,
} from "../types/account.types";

const useSynchronizeAvatar = () => {
  const userId = useAuthStore(
    (state) => state.user?.id
  );

  return (
    updatedUser: AccountProfile
  ): void => {
    const authState =
      useAuthStore.getState();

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

      avatarUrl:
        updatedUser.avatarUrl,

      updatedAt:
        updatedUser.updatedAt,
    });
  };
};

export const useUploadAccountAvatar = () => {
  const synchronizeAvatar =
    useSynchronizeAvatar();

  return useMutation({
    mutationFn: uploadAccountAvatar,

    retry: false,

    gcTime: 0,

    onSuccess: synchronizeAvatar,
  });
};

export const useRemoveAccountAvatar = () => {
  const synchronizeAvatar =
    useSynchronizeAvatar();

  return useMutation({
    mutationFn: removeAccountAvatar,

    retry: false,

    gcTime: 0,

    onSuccess: synchronizeAvatar,
  });
};
