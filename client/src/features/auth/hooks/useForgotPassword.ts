
import { useMutation } from "@tanstack/react-query";

import {
  requestPasswordReset,
} from "../services/password-reset.service";

export const useForgotPassword = () => {
  return useMutation({
    mutationKey: ["auth", "forgot-password"],

    mutationFn: requestPasswordReset,

    retry: false,

    gcTime: 0,
  });
};
