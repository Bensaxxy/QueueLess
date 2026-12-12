

import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type {
  AccountProfile,
  AccountProfileResponse,
  UpdateAccountProfilePayload,
} from "../types/account.types";

export const getAccountProfile = async (): Promise<AccountProfile> => {
  const response =
    await api.get<ApiResponse<AccountProfileResponse>>("/account/me");

  return response.data.data.user;
};

export const updateAccountProfile = async (
  payload: UpdateAccountProfilePayload,
): Promise<AccountProfile> => {
  const response = await api.patch<ApiResponse<AccountProfileResponse>>(
    "/account/me",
    payload,
  );

  return response.data.data.user;
};
