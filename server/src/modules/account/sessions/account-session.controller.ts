
import type {
  Request,
  Response,
} from "express";

import { ApiError } from "../../../utils/api-error";

import { ApiResponse } from "../../../utils/api-response";

import {
  getAccountSessions,
  revokeAccountSession,
  revokeOtherAccountSessions,
} from "./account-session.service";

import {
  accountSessionParamsSchema,
} from "./account-session.validation";

import {
  ACCOUNT_SESSION_MESSAGES,
} from "./account-session.constants";

const getAuthenticatedSession = (
  req: Request
) => {
  if (
    !req.user?.userId ||
    !req.user.sessionId
  ) {
    throw new ApiError(
      401,
      "Authentication required."
    );
  }

  return {
    userId: req.user.userId,

    sessionId: req.user.sessionId,
  };
};

export const getAccountSessionsController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const auth =
      getAuthenticatedSession(req);

    const result =
      await getAccountSessions(
        auth.userId,
        auth.sessionId
      );

    res.status(200).json(
      new ApiResponse(
        200,

        ACCOUNT_SESSION_MESSAGES.FETCHED,

        result
      )
    );
  };

export const revokeAccountSessionController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const auth =
      getAuthenticatedSession(req);

    const params =
      accountSessionParamsSchema.parse(
        req.params
      );

    const result =
      await revokeAccountSession(
        auth.userId,

        auth.sessionId,

        params.sessionId
      );

    res.status(200).json(
      new ApiResponse(
        200,

        ACCOUNT_SESSION_MESSAGES.REVOKED,

        result
      )
    );
  };

export const revokeOtherSessionsController =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const auth =
      getAuthenticatedSession(req);

    const result =
      await revokeOtherAccountSessions(
        auth.userId,

        auth.sessionId
      );

    res.status(200).json(
      new ApiResponse(
        200,

        ACCOUNT_SESSION_MESSAGES.OTHERS_REVOKED,

        result
      )
    );
  };
