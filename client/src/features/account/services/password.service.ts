import { authHttpClient } from "../../../services/refresh.service";
import type { ApiResponse } from "../../../types/api.types";

import type {
  ChangePasswordPayload,
  ChangePasswordResponse,
} from "../types/password.types";

export const changeAccountPassword = async (
  payload: ChangePasswordPayload,
): Promise<ChangePasswordResponse> => {
  const response = await authHttpClient.post<
    ApiResponse<ChangePasswordResponse>
  >("/account/me/password", payload, {
    timeout: 30_000,
  });

  return response.data.data;
};
