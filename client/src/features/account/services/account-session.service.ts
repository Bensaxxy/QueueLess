
import api from "../../../services/api";
import { authHttpClient } from "../../../services/refresh.service";
import type {
  ApiResponse,
} from "../../../types/api.types";

import type {
  AccountSessionListResponse,
  RevokeAccountSessionResponse,
  RevokeOtherSessionsResponse,
} from "../types/account-session.types";

export const getAccountSessions = async (
  signal?: AbortSignal
): Promise<AccountSessionListResponse> => {
  const response = await api.get<
    ApiResponse<AccountSessionListResponse>
  >(
    "/account/me/sessions",
    {
      signal,
    }
  );

  return response.data.data;
};

export const revokeAccountSession = async (
  sessionId: string
): Promise<RevokeAccountSessionResponse> => {
  const response =
    await authHttpClient.delete<
      ApiResponse<RevokeAccountSessionResponse>
    >(
      `/account/me/sessions/${encodeURIComponent(
        sessionId
      )}`
    );

  return response.data.data;
};

export const revokeOtherAccountSessions =
  async (): Promise<RevokeOtherSessionsResponse> => {
    const response =
      await authHttpClient.delete<
        ApiResponse<RevokeOtherSessionsResponse>
      >(
        "/account/me/sessions/others"
      );

    return response.data.data;
  };
