import {
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

import {
  RealtimeAuthError,
} from "./realtime-auth.errors";

import type {
  VerifiedBusinessAccess,
  VerifiedCustomerAccess,
  RealtimeSocketIdentity,
} from "./realtime-auth.types";

export interface RealtimeAuthDependencies {
  verifyBusinessAccess: (
    accessToken: string,

    businessId: string | undefined,

    signal: AbortSignal,
  ) => Promise<VerifiedBusinessAccess>;

  verifyCustomerAccess: (
    ticketId: string,

    accessToken: string,

    signal: AbortSignal,
  ) => Promise<VerifiedCustomerAccess>;

  revalidateIdentity: (
    identity: RealtimeSocketIdentity,

    signal: AbortSignal,
  ) => Promise<boolean | "business_access_revoked">;
}

let dependencies:
  | RealtimeAuthDependencies
  | null = null;

export const configureRealtimeAuth = (
  configuration: RealtimeAuthDependencies,
): void => {
  if (dependencies) {
    throw new Error(
      "Real-time authentication is already configured.",
    );
  }

  dependencies = configuration;
};

export const getRealtimeAuthDependencies =
  (): RealtimeAuthDependencies => {
    if (!dependencies) {
      throw new RealtimeAuthError(
        "Authentication is temporarily unavailable.",

        REALTIME_AUTH_ERROR_CODES
          .AUTHENTICATION_UNAVAILABLE,

        true,
      );
    }

    return dependencies;
  };

export const isRealtimeAuthConfigured =
  (): boolean => {
    return dependencies !== null;
  };
