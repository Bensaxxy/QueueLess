import {
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

import {
  RealtimeAuthError,
} from "./realtime-auth.errors";

import type {
  RealtimeSocket,
} from "../realtime.types";

import type {
  RealtimeSocketIdentity,
  BusinessSocketIdentity,
  CustomerSocketIdentity,
} from "./realtime-auth.types";

export const requireRealtimeIdentity = (
  socket: RealtimeSocket,
): RealtimeSocketIdentity => {
  const identity =
    socket.data.identity;

  if (
    !socket.connected ||
    !socket.data.authenticated ||
    !socket.data.authorizationValid ||
    !identity
  ) {
    throw new RealtimeAuthError(
      "Authentication is required.",

      REALTIME_AUTH_ERROR_CODES
        .AUTHENTICATION_REQUIRED,
    );
  }

  if (
    identity.expiresAt !== null &&
    identity.expiresAt <= Date.now()
  ) {
    throw new RealtimeAuthError(
      "Your access credentials have expired.",

      REALTIME_AUTH_ERROR_CODES
        .TOKEN_EXPIRED,
    );
  }

  return identity;
};

export const requireBusinessSocket = (
  socket: RealtimeSocket,
): BusinessSocketIdentity => {
  const identity =
    requireRealtimeIdentity(socket);

  if (identity.type !== "business") {
    throw new RealtimeAuthError(
      "Business access is required.",

      REALTIME_AUTH_ERROR_CODES
        .ACCESS_DENIED,
    );
  }

  return identity;
};

export const requireCustomerSocket = (
  socket: RealtimeSocket,
): CustomerSocketIdentity => {
  const identity =
    requireRealtimeIdentity(socket);

  if (identity.type !== "customer") {
    throw new RealtimeAuthError(
      "Customer access is required.",

      REALTIME_AUTH_ERROR_CODES
        .ACCESS_DENIED,
    );
  }

  return identity;
};

export const requireBusinessAccess = (
  socket: RealtimeSocket,

  businessId: string,
): BusinessSocketIdentity => {
  const identity =
    requireBusinessSocket(socket);

  if (
    identity.businessId !==
    businessId.toLowerCase()
  ) {
    throw new RealtimeAuthError(
      "You do not have access to this business.",

      REALTIME_AUTH_ERROR_CODES
        .ACCESS_DENIED,
    );
  }

  return identity;
};

export const requireCustomerTicketAccess = (
  socket: RealtimeSocket,

  ticketId: string,
): CustomerSocketIdentity => {
  const identity =
    requireCustomerSocket(socket);

  if (
    identity.ticketId !==
    ticketId.toLowerCase()
  ) {
    throw new RealtimeAuthError(
      "You do not have access to this ticket.",

      REALTIME_AUTH_ERROR_CODES
        .ACCESS_DENIED,
    );
  }

  return identity;
};

export const requireCustomerQueueAccess = (
  socket: RealtimeSocket,

  queueId: string,
): CustomerSocketIdentity => {
  const identity =
    requireCustomerSocket(socket);

  if (
    identity.queueId !==
    queueId.toLowerCase()
  ) {
    throw new RealtimeAuthError(
      "You do not have access to this queue.",

      REALTIME_AUTH_ERROR_CODES
        .ACCESS_DENIED,
    );
  }

  return identity;
};