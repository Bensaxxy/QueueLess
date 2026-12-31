import api from "../../services/api";
import type { ApiResponse } from "../../types/api.types";
import type { ThemePreference, ThemePreferenceResponse } from "./theme.types";

export const getThemePreference = async (): Promise<ThemePreference> => {
  const response = await api.get<ApiResponse<ThemePreferenceResponse>>("/account/me/preferences/theme");
  return response.data.data.themePreference;
};

export const saveThemePreference = async (themePreference: ThemePreference): Promise<ThemePreference> => {
  const response = await api.patch<ApiResponse<ThemePreferenceResponse>>("/account/me/preferences/theme", { themePreference });
  return response.data.data.themePreference;
};
