import {
  configureRealtimeAuth,
} from "../modules/realtime/auth/realtime-auth.dependencies";

import {
  RealtimeAuthError,
} from "../modules/realtime/auth/realtime-auth.errors";

import {
  REALTIME_AUTH_ERROR_CODES,
} from "../modules/realtime/auth/realtime-auth.constants";

import type {
  VerifiedBusinessAccess,
  VerifiedCustomerAccess,
  RealtimeSocketIdentity,
} from "../modules/realtime/auth/realtime-auth.types";

export interface QueueLessAuthServices {
  verifyBusinessAccess: (
    accessToken: string,

    signal: AbortSignal,
  ) => Promise<VerifiedBusinessAccess>;

  verifyCustomerAccess: (
    ticketId: string,

    accessToken: string,

    signal: AbortSignal,
  ) => Promise<VerifiedCustomerAccess>;

  validateBusinessSession: (
    identity: Extract<
      RealtimeSocketIdentity,
      { type: "business" }
    >,

    signal: AbortSignal,
  ) => Promise<boolean>;

  validateCustomerSession: (
    identity: Extract<
      RealtimeSocketIdentity,
      { type: "customer" }
    >,

    signal: AbortSignal,
  ) => Promise<boolean>;
}

export const initializeRealtimeAuthentication =
  (
    services: QueueLessAuthServices,
  ): void => {
    configureRealtimeAuth({
      verifyBusinessAccess:
        async (
          accessToken,

          signal,
        ) => {
          signal.throwIfAborted();

          const verified =
            await services
              .verifyBusinessAccess(
                accessToken,

                signal,
              );

          signal.throwIfAborted();

          if (
            verified.role !==
            "BUSINESS_OWNER"
          ) {
            throw new RealtimeAuthError(
              "Business owner access is required.",

              REALTIME_AUTH_ERROR_CODES
                .ACCESS_DENIED,
            );
          }

          return verified;
        },

      verifyCustomerAccess:
        async (
          ticketId,

          accessToken,

          signal,
        ) => {
          signal.throwIfAborted();

          const verified =
            await services
              .verifyCustomerAccess(
                ticketId,

                accessToken,

                signal,
              );

          signal.throwIfAborted();

          return verified;
        },

      revalidateIdentity:
        async (
          identity,

          signal,
        ) => {
          signal.throwIfAborted();

          const valid =
            identity.type === "business"
              ? await services
                  .validateBusinessSession(
                    identity,

                    signal,
                  )
              : await services
                  .validateCustomerSession(
                    identity,

                    signal,
                  );

          signal.throwIfAborted();

          return valid;
        },
    });
  };