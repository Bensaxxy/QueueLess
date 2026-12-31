
import { useQuery } from "@tanstack/react-query";

import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import {
  BUSINESS_QUERY_KEYS,
} from "../constants/business.constants";

import {
  getMyBusiness,
} from "../services/business.service";

export const useBusiness = (options: { enabled?: boolean } = {}) => {
  const user = useAuthStore(
    (state) => state.user
  );

  const status = useAuthStore(
    (state) => state.status
  );

  return useQuery({
    queryKey: [
      ...BUSINESS_QUERY_KEYS.me(),
      user?.id,
    ],

    queryFn: getMyBusiness,

    enabled:
      status === "authenticated" &&
      Boolean(user?.id) &&
      user?.isEmailVerified === true &&
      options.enabled !== false,

    staleTime: 60_000,

    retry: false,

    refetchOnWindowFocus: false,
  });
};
