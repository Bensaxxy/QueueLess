import { useMutation } from "@tanstack/react-query";

import { resetPassword } from "../services/password-reset.service";

import { clearAuthSession } from "../services/auth-session.service";

import { withAuthLock } from "../../../services/auth-lock";

import { publishAuthEvent } from "../../../services/auth-events";

import { advanceRefreshVersion } from "../../../services/refresh.service";

import type { ResetPasswordCredentials } from "../schemas/password-reset.schema";

export const useResetPassword = () => {
  return useMutation({
    mutationKey: ["auth", "reset-password"],

    mutationFn: (credentials: ResetPasswordCredentials) =>
      withAuthLock(async () => {
        const message = await resetPassword(credentials);

        advanceRefreshVersion();

        await clearAuthSession();

        publishAuthEvent("SIGNED_OUT");

        return message;
      }),

    retry: false,

    gcTime: 0,
  });
};
