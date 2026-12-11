

import { getApiError } from "../../../lib/api-error";
import api from "../../../services/api";

import type {
  ApiResponse,
} from "../../../types/api.types";

import {
  BUSINESS_ERROR_CODES,
} from "../constants/business.constants";

import type {
  Business,
  BusinessResponse,
  CreateBusinessPayload,
  UpdateBusinessPayload,
} from "../types/business.types";

// ========================================
// GET MY BUSINESS
// ========================================

export const getMyBusiness =
  async (): Promise<Business | null> => {
    try {
      const response =
        await api.get<ApiResponse<BusinessResponse>>(
          "/businesses/me"
        );

      return response.data.data.business;
    } catch (error) {
      const apiError = getApiError(error);

      if (
        apiError.statusCode === 404 &&
        apiError.code === BUSINESS_ERROR_CODES.NOT_FOUND
      ) {
        return null;
      }

      throw error;
    }
  };

// ========================================
// CREATE BUSINESS
// ========================================

export const createBusiness =
  async (
    payload: CreateBusinessPayload
  ): Promise<Business> => {
    const response =
      await api.post<ApiResponse<BusinessResponse>>(
        "/businesses",
        payload
      );

    return response.data.data.business;
  };

// ========================================
// UPDATE BUSINESS
// ========================================

export const updateMyBusiness =
  async (
    payload: UpdateBusinessPayload
  ): Promise<Business> => {
    const response =
      await api.patch<ApiResponse<BusinessResponse>>(
        "/businesses/me",
        payload
      );

    return response.data.data.business;
  };
