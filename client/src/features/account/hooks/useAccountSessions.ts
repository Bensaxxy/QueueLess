
import {
  useQuery,
} from "@tanstack/react-query";

import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import {
  getAccountSessions,
} from "../services/account-session.service";

import {
  ACCOUNT_SESSION_QUERY_KEYS,
  ACCOUNT_SESSION_CONFIG,
} from "../constants/account-session.constants";

export const useAccountSessions = (
  enabled = true
) => {
  const user = useAuthStore(
    (state) => state.user
  );

  const status = useAuthStore(
    (state) => state.status
  );

  return useQuery({
    queryKey:
      ACCOUNT_SESSION_QUERY_KEYS.list(
        user?.id
      ),

    queryFn: ({ signal }) =>
      getAccountSessions(signal),

    enabled:
      enabled &&
      status === "authenticated" &&
      Boolean(user?.id),

    staleTime:
      ACCOUNT_SESSION_CONFIG.STALE_TIME,

    refetchInterval: enabled
      ? ACCOUNT_SESSION_CONFIG.REFETCH_INTERVAL
      : false,

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,

    retry: false,
  });
};
