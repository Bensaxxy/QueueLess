import { Types } from "mongoose";

import { Session } from "../../sessions/session.model";

import { ApiError } from "../../../utils/api-error";

import { getDeviceInformation } from "../../../utils/device";

import {
  ACCOUNT_SESSION_MESSAGES,
  ACCOUNT_SESSION_ERROR_CODES,
} from "./account-session.constants";

import type {
  AccountSessionListResponse,
  PublicAccountSession,
  RevokeAccountSessionResponse,
  RevokeOtherSessionsResponse,
} from "./account-session.types";

const getActiveSessionFilter = (userId: string, now: Date) => ({
  userId: new Types.ObjectId(userId),

  isRevoked: false,

  expiresAt: {
    $gt: now,
  },

  absoluteExpiresAt: {
    $gt: now,
  },
});

export const getAccountSessions = async (
  userId: string,
  currentSessionId: string,
): Promise<AccountSessionListResponse> => {
  const now = new Date();

  const sessions = await Session.find(getActiveSessionFilter(userId, now))
    .select("_id userAgent createdAt lastUsedAt expiresAt absoluteExpiresAt")
    .sort({
      lastUsedAt: -1,
      _id: -1,
    })
    .lean();

  const publicSessions: PublicAccountSession[] = sessions.map((session) => {
    const sessionId = session._id.toString();

    const effectiveExpiry = new Date(
      Math.min(
        session.expiresAt.getTime(),
        session.absoluteExpiresAt.getTime(),
      ),
    );

    return {
      id: sessionId,

      device: getDeviceInformation(session.userAgent),

      isCurrent: sessionId === currentSessionId,

      createdAt: session.createdAt.toISOString(),

      lastActiveAt: (session.lastUsedAt ?? session.createdAt).toISOString(),

      expiresAt: effectiveExpiry.toISOString(),
    };
  });

  publicSessions.sort(
    (first, second) => Number(second.isCurrent) - Number(first.isCurrent),
  );

  return {
    sessions: publicSessions,

    summary: {
      total: publicSessions.length,

      otherSessions: publicSessions.filter((session) => !session.isCurrent)
        .length,
    },
  };
};

export const revokeAccountSession = async (
  userId: string,
  currentSessionId: string,
  targetSessionId: string,
): Promise<RevokeAccountSessionResponse> => {
  const targetId = new Types.ObjectId(targetSessionId);

  if (targetId.toString() === currentSessionId) {
    throw new ApiError(
      400,

      ACCOUNT_SESSION_MESSAGES.CURRENT_SESSION,

      [],

      ACCOUNT_SESSION_ERROR_CODES.CURRENT_SESSION,
    );
  }

  const now = new Date();

  const result = await Session.updateOne(
    {
      ...getActiveSessionFilter(userId, now),

      _id: targetId,
    },
    {
      $set: {
        isRevoked: true,

        revokedAt: now,

        revokedReason: "Session revoked by account owner.",
      },
    },
  );

  if (result.matchedCount === 0) {
    throw new ApiError(
      404,

      ACCOUNT_SESSION_MESSAGES.NOT_FOUND,

      [],

      ACCOUNT_SESSION_ERROR_CODES.NOT_FOUND,
    );
  }

  return {
    sessionId: targetId.toString(),
  };
};

export const revokeOtherAccountSessions = async (
  userId: string,
  currentSessionId: string,
): Promise<RevokeOtherSessionsResponse> => {
  const now = new Date();

  const result = await Session.updateMany(
    {
      ...getActiveSessionFilter(userId, now),

      _id: {
        $ne: new Types.ObjectId(currentSessionId),
      },
    },
    {
      $set: {
        isRevoked: true,

        revokedAt: now,

        revokedReason: "All other sessions revoked by account owner.",
      },
    },
  );

  return {
    revokedCount: result.modifiedCount,
  };
};
