
import {
  useMutation,
} from "@tanstack/react-query";

import {
  signIn,
} from "../features/auth/services/auth-session.service";

import {
  useAuthSessionLifecycle,
} from "../providers/SessionLifecycleProvider";

import type { LoginCredentials } from "../features/auth/types/auth.types";

export const useLogin = () => {
  const { beginSession } = useAuthSessionLifecycle();

  return useMutation({
    mutationKey: ["auth", "login"],

    mutationFn: (credentials: LoginCredentials) =>
      signIn(credentials, beginSession),

    retry: false,

    gcTime: 0,
  });
};
