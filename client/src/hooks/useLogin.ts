
import {
  useMutation,
} from "@tanstack/react-query";

import {
  signIn,
} from "../features/auth/services/auth-session.service";

export const useLogin = () => {
  return useMutation({
    mutationKey: ["auth", "login"],

    mutationFn: signIn,

    retry: false,

    gcTime: 0,
  });
};
