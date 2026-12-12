import api from "../../../services/api";
import type {
  ApiResponse,
} from "../../../types/api.types";

import type {
  BusinessProfile,
  UpdateBusinessSettingsPayload,
} from "../types/settings.types";

interface BusinessSettingsResponse {
  business: BusinessProfile;
}

export const updateBusinessSettings = async (
  payload: UpdateBusinessSettingsPayload
): Promise<BusinessProfile> => {
  const response = await api.patch<
    ApiResponse<BusinessSettingsResponse>
  >("/businesses/me", payload);

  return response.data.data.business;
};
