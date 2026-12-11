
import type {
  BusinessCategory,
} from "../constants/business.constants";

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  category: BusinessCategory;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  logoUrl: string | null;
  timezone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBusinessPayload {
  name: string;
  category: BusinessCategory;
  description?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  timezone: string;
}

export type UpdateBusinessPayload =
  Partial<CreateBusinessPayload>;

export interface BusinessResponse {
  business: Business;
}
