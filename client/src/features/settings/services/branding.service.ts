
import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type { BusinessProfile } from "../types/settings.types";

interface BrandingResponse {
  business: BusinessProfile;
}

export const uploadBusinessLogo = async (
  file: File,
): Promise<BusinessProfile> => {
  const formData = new FormData();

  formData.append("logo", file);

  const response = await api.post<ApiResponse<BrandingResponse>>(
    "/businesses/me/branding/logo",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },

      timeout: 90_000,
    },
  );

  return response.data.data.business;
};

export const removeBusinessLogo = async (): Promise<BusinessProfile> => {
  const response = await api.delete<ApiResponse<BrandingResponse>>(
    "/businesses/me/branding/logo",
    {
      timeout: 60_000,
    },
  );

  return response.data.data.business;
};
