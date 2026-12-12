import { useMutation } from "@tanstack/react-query";

import { changePasswordAndSignOut } from "../../auth/services/auth-session.service";

export const useChangePassword = () => {
  return useMutation({
    mutationFn: changePasswordAndSignOut,

    retry: false,

    gcTime: 0,
  });
};
