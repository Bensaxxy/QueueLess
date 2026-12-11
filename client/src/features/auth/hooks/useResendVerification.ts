import { useMutation } from "@tanstack/react-query";

import {
  resendVerificationEmail,
} from "../services/email-verification.service";

export const useResendVerification = () => {
  return useMutation({
    mutationKey: [
      "auth",
      "resend-verification",
    ],

    mutationFn: resendVerificationEmail,

    retry: false,

    gcTime: 0,
  });
};