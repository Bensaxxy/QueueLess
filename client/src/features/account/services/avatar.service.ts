import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type {
  AccountProfile,
  AccountProfileResponse,
} from "../types/account.types";

export const uploadAccountAvatar = async (
  file: File,
): Promise<AccountProfile> => {
  const formData = new FormData();

  formData.append("avatar", file);

  const response = await api.post<ApiResponse<AccountProfileResponse>>(
    "/account/me/avatar",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },

      timeout: 90_000,
    },
  );

  return response.data.data.user;
};

export const removeAccountAvatar = async (): Promise<AccountProfile> => {
  const response = await api.delete<ApiResponse<AccountProfileResponse>>(
    "/account/me/avatar",
    {
      timeout: 60_000,
    },
  );

  return response.data.data.user;
};
