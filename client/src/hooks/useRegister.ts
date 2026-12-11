
import {
  useMutation,
} from "@tanstack/react-query";

import {
  signUp,
} from "../features/auth/services/auth-session.service";

export const useRegister = () => {
  return useMutation({
    mutationKey: ["auth", "register"],

    mutationFn: signUp,

    retry: false,

    gcTime: 0,
  });
};
