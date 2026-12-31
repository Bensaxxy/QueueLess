import jwt from "jsonwebtoken";

import { createHash } from "node:crypto";

import { Business } from "../modules/businesses/business.model";

import { Queue } from "../modules/queues/queue.model";

import { Ticket } from "../modules/tickets/ticket.model";

import { findSessionById } from "../modules/sessions/session.service";

import { findUserById } from "../modules/users/user.service";

import { UserRole } from "../types/enums";
import { BusinessMembership } from "../modules/team/business-membership.model";

import { verifyAccessToken } from "../utils/token";

import { REALTIME_AUTH_ERROR_CODES } from "../modules/realtime/auth/realtime-auth.constants";

import { RealtimeAuthError } from "../modules/realtime/auth/realtime-auth.errors";

import type {
  RealtimeSocketIdentity,
  VerifiedBusinessAccess,
  VerifiedCustomerAccess,
} from "../modules/realtime/auth/realtime-auth.types";

const throwIfAborted = (signal: AbortSignal): void => {
  signal.throwIfAborted();
};

const getVerifiedTokenExpiration = (accessToken: string): number => {
  const decoded = jwt.decode(accessToken);

  if (
    !decoded ||
    typeof decoded === "string" ||
    typeof decoded.exp !== "number"
  ) {
    throw new RealtimeAuthError(
      "Invalid access credentials.",
      REALTIME_AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  return decoded.exp * 1_000;
};

const isSessionActive = (
  session: Awaited<ReturnType<typeof findSessionById>>,
  userId: string,
): boolean => {
  const now = Date.now();

  return Boolean(
    session &&
    session.userId.toString() === userId &&
    !session.isRevoked &&
    session.expiresAt.getTime() > now &&
    session.absoluteExpiresAt.getTime() > now,
  );
};

export const verifyBusinessAccess = async (
  accessToken: string,
  selectedBusinessId: string | undefined,
  signal: AbortSignal,
): Promise<VerifiedBusinessAccess> => {
  throwIfAborted(signal);

  let payload: ReturnType<typeof verifyAccessToken>;

  try {
    payload = verifyAccessToken(accessToken);
  } catch {
    throw new RealtimeAuthError(
      "Invalid or expired access credentials.",
      REALTIME_AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  if (payload.role !== UserRole.BUSINESS_OWNER) {
    throw new RealtimeAuthError(
      "Business owner access is required.",
      REALTIME_AUTH_ERROR_CODES.ACCESS_DENIED,
    );
  }

  const expiresAt = getVerifiedTokenExpiration(accessToken);

  if (expiresAt <= Date.now()) {
    throw new RealtimeAuthError(
      "Your access credentials have expired.",
      REALTIME_AUTH_ERROR_CODES.TOKEN_EXPIRED,
    );
  }

  if (selectedBusinessId && !/^[a-f\d]{24}$/i.test(selectedBusinessId)) {
    throw new RealtimeAuthError("Invalid business workspace.", REALTIME_AUTH_ERROR_CODES.ACCESS_DENIED);
  }

  const [session, user, ownedBusiness, memberships] = await Promise.all([
    findSessionById(payload.sessionId),
    findUserById(payload.sub),
    Business.findOne({ ownerId: payload.sub, ...(selectedBusinessId ? { _id: selectedBusinessId } : {}) }),
    BusinessMembership.find({ userId: payload.sub, status: "ACTIVE", ...(selectedBusinessId ? { businessId: selectedBusinessId } : {}) }).limit(2),
  ]);

  throwIfAborted(signal);

  if (!session || !isSessionActive(session, payload.sub)) {
    throw new RealtimeAuthError(
      "Your authenticated session is no longer active.",
      REALTIME_AUTH_ERROR_CODES.SESSION_REVOKED,
    );
  }

  if (
    !user ||
    !user.isActive ||
    !user.isEmailVerified ||
    user.role !== UserRole.BUSINESS_OWNER
  ) {
    throw new RealtimeAuthError(
      "You do not have permission to access this resource.",
      REALTIME_AUTH_ERROR_CODES.ACCESS_DENIED,
    );
  }

  if (!selectedBusinessId && !ownedBusiness && memberships.length > 1) {
    throw new RealtimeAuthError("Choose one business workspace before connecting.", REALTIME_AUTH_ERROR_CODES.ACCESS_DENIED);
  }
  const membership = ownedBusiness ? null : memberships[0] ?? null;
  if (!ownedBusiness && !membership) {
    throw new RealtimeAuthError("An active business membership is required.", REALTIME_AUTH_ERROR_CODES.BUSINESS_ACCESS_REVOKED);
  }
  const business = ownedBusiness ?? (membership ? await Business.findById(membership.businessId) : null);
  if (!business || !business.isActive || (!ownedBusiness && !membership)) {
    throw new RealtimeAuthError(
      "The business associated with this account is unavailable.",
      REALTIME_AUTH_ERROR_CODES.BUSINESS_NOT_FOUND,
    );
  }

  return {
    userId: user._id.toString(),
    businessId: business._id.toString(),
    role: ownedBusiness ? "OWNER" : membership!.role,
    membershipId: ownedBusiness ? null : membership!._id.toString(),
    queueIds: ownedBusiness ? [] : membership!.queueIds.map(String),
    sessionId: session._id.toString(),
    expiresAt: Math.min(expiresAt, session.expiresAt.getTime()),
  };
};

export const verifyCustomerAccess = async (
  ticketId: string,
  accessToken: string,
  signal: AbortSignal,
): Promise<VerifiedCustomerAccess> => {
  throwIfAborted(signal);

  const accessTokenHash = createHash("sha256")
    .update(accessToken)
    .digest("hex");

  const ticket = await Ticket.findOne({
    _id: ticketId,
    accessTokenHash,
  }).select("_id businessId queueId");

  throwIfAborted(signal);

  if (!ticket) {
    throw new RealtimeAuthError(
      "Invalid ticket access credentials.",
      REALTIME_AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  const [business, queue] = await Promise.all([
    Business.findById(ticket.businessId).select("_id"),
    Queue.findOne({
      _id: ticket.queueId,
      businessId: ticket.businessId,
    }).select("_id"),
  ]);

  throwIfAborted(signal);

  if (!business || !queue) {
    throw new RealtimeAuthError(
      "The ticket context is unavailable.",
      REALTIME_AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  return {
    ticketId: ticket._id.toString(),
    queueId: ticket.queueId.toString(),
    businessId: ticket.businessId.toString(),
    expiresAt: null,
  };
};

export const validateBusinessSession = async (
  identity: Extract<RealtimeSocketIdentity, { type: "business" }>,
  signal: AbortSignal,
): Promise<boolean | "business_access_revoked"> => {
  throwIfAborted(signal);

  if (!identity.sessionId) {
    return false;
  }

  const [session, user, ownedBusiness, membership] = await Promise.all([
    findSessionById(identity.sessionId),
    findUserById(identity.userId),
    Business.findOne({
      _id: identity.businessId,
      ownerId: identity.userId,
      isActive: true,
    }).select("_id"),
    identity.membershipId ? BusinessMembership.findOne({ _id: identity.membershipId, businessId: identity.businessId, userId: identity.userId, status: "ACTIVE" }).select("_id role queueIds") : Promise.resolve(null),
  ]);

  throwIfAborted(signal);

  const sessionIsValid = Boolean(isSessionActive(session, identity.userId) && user && user.isActive && user.isEmailVerified && user.role === UserRole.BUSINESS_OWNER);
  if (!sessionIsValid) return false;
  return identity.role === "OWNER"
    ? Boolean(ownedBusiness) || "business_access_revoked"
    : membership?.role === identity.role || "business_access_revoked";
};

export const validateCustomerSession = async (
  identity: Extract<RealtimeSocketIdentity, { type: "customer" }>,
  signal: AbortSignal,
): Promise<boolean> => {
  throwIfAborted(signal);

  const [ticket, business, queue] = await Promise.all([
    Ticket.findOne({
      _id: identity.ticketId,
      businessId: identity.businessId,
      queueId: identity.queueId,
    }).select("_id"),
    Business.findById(identity.businessId).select("_id"),
    Queue.findOne({
      _id: identity.queueId,
      businessId: identity.businessId,
    }).select("_id"),
  ]);

  throwIfAborted(signal);

  return Boolean(ticket && business && queue);
};
