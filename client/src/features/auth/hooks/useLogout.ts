import { useMutation } from "@tanstack/react-query";
import { signOut } from "../services/auth-session.service";

export const useLogout = () => {
  return useMutation({
    mutationKey: ["auth", "logout"],

    mutationFn: (allDevices: boolean = false) => signOut(allDevices),

    retry: false,

    gcTime: 0,
  });
};
