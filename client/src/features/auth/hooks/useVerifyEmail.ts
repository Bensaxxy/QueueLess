
import { useMutation } from "@tanstack/react-query";

import {
  verifyEmailAddress,
} from "../services/email-verification.service";

export const useVerifyEmail = () => {
  return useMutation({
    mutationKey: [
      "auth",
      "verify-email",
    ],

    mutationFn: verifyEmailAddress,

    retry: false,

    gcTime: 0,
  });
};
