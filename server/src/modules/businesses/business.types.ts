import type { BusinessCategory } from "./business.constants";

export interface BusinessResponse {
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
