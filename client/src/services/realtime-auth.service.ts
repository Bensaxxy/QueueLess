import api from "./api";
import type { ApiResponse } from "../types/api.types";

export const getRealtimeAccessToken = async (): Promise<string> => {
  const response = await api.get<
    ApiResponse<{ accessToken: string }>
  >("/auth/realtime-token");

  return response.data.data.accessToken;
};
