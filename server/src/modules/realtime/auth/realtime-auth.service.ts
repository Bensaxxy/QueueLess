import {
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

import {
  RealtimeAuthError,
} from "./realtime-auth.errors";

import {
  getRealtimeAuthDependencies,
} from "./realtime-auth.dependencies";

import type {
  RealtimeSocketCredentials,
  RealtimeSocketIdentity,
  BusinessSocketIdentity,
  CustomerSocketIdentity,
} from "./realtime-auth.types";

const isValidObjectId = (
  value: unknown,
): value is string => {
  return (
    typeof value === "string" &&
    /^[a-fA-F0-9]{24}$/.test(value)
  );
};

const validateExpiration = (
  expiresAt: number | null,
): void => {
  if (expiresAt === null) {
    return;
  }

  if (
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now()
  ) {
    throw new RealtimeAuthError(
      "Your access credentials have expired.",

      REALTIME_AUTH_ERROR_CODES
        .TOKEN_EXPIRED,
    );
  }
};

export const authenticateRealtimeConnection =
  async (
    credentials: RealtimeSocketCredentials,

    signal: AbortSignal,
  ): Promise<RealtimeSocketIdentity> => {
    signal.throwIfAborted();

    const dependencies =
      getRealtimeAuthDependencies();

    if (
      credentials.type === "business"
    ) {
      const verified =
        await dependencies
          .verifyBusinessAccess(
            credentials.accessToken,

            credentials.businessId,

            signal,
          );

      signal.throwIfAborted();

      if (
        !isValidObjectId(
          verified.userId,
        ) ||
        !isValidObjectId(
          verified.businessId,
        )
      ) {
        throw new RealtimeAuthError(
          "You do not have permission to access this resource.",

          REALTIME_AUTH_ERROR_CODES
            .ACCESS_DENIED,
        );
      }

      if (
        typeof verified.expiresAt !==
        "number"
      ) {
        throw new RealtimeAuthError(
          "Invalid access credentials.",

          REALTIME_AUTH_ERROR_CODES
            .INVALID_CREDENTIALS,
        );
      }

      validateExpiration(
        verified.expiresAt,
      );

      const identity:
        BusinessSocketIdentity = {
          type: "business",

          userId:
            verified.userId.toLowerCase(),

          businessId:
            verified.businessId.toLowerCase(),

          role: verified.role,

          membershipId: verified.membershipId,

          queueIds: verified.queueIds,

          sessionId:
            verified.sessionId,

          expiresAt:
            verified.expiresAt,

          authenticatedAt:
            new Date().toISOString(),
        };

      return identity;
    }

    const verified =
      await dependencies
        .verifyCustomerAccess(
          credentials.ticketId,

          credentials.accessToken,

          signal,
        );

    signal.throwIfAborted();

    if (
      !isValidObjectId(
        verified.ticketId,
      ) ||
      !isValidObjectId(
        verified.queueId,
      ) ||
      !isValidObjectId(
        verified.businessId,
      ) ||
      verified.ticketId.toLowerCase() !==
        credentials.ticketId.toLowerCase()
    ) {
      throw new RealtimeAuthError(
        "Invalid ticket access credentials.",

        REALTIME_AUTH_ERROR_CODES
          .INVALID_CREDENTIALS,
      );
    }

    validateExpiration(
      verified.expiresAt,
    );

    const identity:
      CustomerSocketIdentity = {
        type: "customer",

        ticketId:
          verified.ticketId.toLowerCase(),

        queueId:
          verified.queueId.toLowerCase(),

        businessId:
          verified.businessId.toLowerCase(),

        expiresAt:
          verified.expiresAt,

        authenticatedAt:
          new Date().toISOString(),
      };

    return identity;
  };

export const revalidateRealtimeIdentity =
  async (
    identity: RealtimeSocketIdentity,

    signal: AbortSignal,
  ): Promise<void> => {
    signal.throwIfAborted();

    validateExpiration(
      identity.expiresAt,
    );

    const dependencies =
      getRealtimeAuthDependencies();

    const isValid =
      await dependencies.revalidateIdentity(
        identity,

        signal,
      );

    signal.throwIfAborted();

    validateExpiration(
      identity.expiresAt,
    );

    if (isValid === "business_access_revoked") {
      throw new RealtimeAuthError(
        "Your business membership or assignments changed.",
        REALTIME_AUTH_ERROR_CODES.BUSINESS_ACCESS_REVOKED,
      );
    }

    if (!isValid) {
      throw new RealtimeAuthError(
        "Your access is no longer available.",

        REALTIME_AUTH_ERROR_CODES
          .SESSION_REVOKED,
      );
    }
  };
