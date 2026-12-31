import {
  configureRealtimeAuth,
} from "../modules/realtime/auth/realtime-auth.dependencies";

import type {
  VerifiedBusinessAccess,
  VerifiedCustomerAccess,
  RealtimeSocketIdentity,
} from "../modules/realtime/auth/realtime-auth.types";

export interface QueueLessAuthServices {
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

  validateBusinessSession: (
    identity: Extract<
      RealtimeSocketIdentity,
      { type: "business" }
    >,

    signal: AbortSignal,
  ) => Promise<boolean | "business_access_revoked">;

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

          businessId,

          signal,
        ) => {
          signal.throwIfAborted();

          const verified =
            await services
              .verifyBusinessAccess(
                accessToken,

                businessId,

                signal,
              );

          signal.throwIfAborted();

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
