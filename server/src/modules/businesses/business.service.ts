import mongoose from "mongoose";

import { Business, type BusinessDocument } from "./business.model";

import {
  BUSINESS_CONFIG,
  BUSINESS_MESSAGES,
  BUSINESS_ERROR_CODES,
} from "./business.constants";

import type { BusinessResponse } from "./business.types";

import type {
  CreateBusinessInput,
  UpdateBusinessInput,
} from "./business.validation";

import { ApiError } from "../../utils/api-error";

import { generateSlug, generateSlugSuffix } from "../../utils/slug";
import { BusinessMembership } from "../team/business-membership.model";

const MAX_SLUG_ATTEMPTS = 5;

// ========================================
// FORMAT BUSINESS RESPONSE
// ========================================

export const toBusinessResponse = (
  business: BusinessDocument,
): BusinessResponse => {
  return {
    id: business._id.toString(),

    ownerId: business.ownerId.toString(),

    name: business.name,

    slug: business.slug,

    category: business.category ?? "OTHER",

    description: business.description ?? null,

    email: business.email ?? null,

    phone: business.phone ?? null,

    address: business.address ?? null,

    logoUrl: business.logoUrl ?? null,

    timezone: business.timezone,

    isActive: business.isActive,

    createdAt: business.createdAt.toISOString(),

    updatedAt: business.updatedAt.toISOString(),
  };
};

// ========================================
// BUSINESS LOOKUP
// ========================================

export const findBusinessByOwnerId = async (
  ownerId: string,
): Promise<BusinessDocument | null> => {
  return Business.findOne({
    ownerId,
  });
};

// ========================================
// CREATE BUSINESS
// ========================================

export const createBusiness = async (
  ownerId: string,

  input: CreateBusinessInput,
): Promise<BusinessResponse> => {
  const existingBusiness = await findBusinessByOwnerId(ownerId);

  if (existingBusiness) {
    throw new ApiError(
      409,

      BUSINESS_MESSAGES.ALREADY_EXISTS,

      [],

      BUSINESS_ERROR_CODES.ALREADY_EXISTS,
    );
  }

  const baseSlug = generateSlug(
    input.name,

    BUSINESS_CONFIG.MAX_SLUG_LENGTH - 9,
  );

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug =
      attempt === 0 ? baseSlug : `${baseSlug}-${generateSlugSuffix()}`;

    try {
      const business = await Business.create({
        ownerId,

        name: input.name,

        slug,

        category: input.category,

        description: input.description || undefined,

        email: input.email || undefined,

        phone: input.phone || undefined,

        address: input.address || undefined,

        timezone: input.timezone,

        isActive: true,
      });

      return toBusinessResponse(business);
    } catch (error) {
      if (
        error instanceof mongoose.mongo.MongoServerError &&
        error.code === 11000
      ) {
        if (error.keyPattern?.ownerId) {
          throw new ApiError(
            409,

            BUSINESS_MESSAGES.ALREADY_EXISTS,

            [],

            BUSINESS_ERROR_CODES.ALREADY_EXISTS,
          );
        }

        if (error.keyPattern?.slug) {
          continue;
        }
      }

      throw error;
    }
  }

  throw new ApiError(
    503,

    BUSINESS_MESSAGES.SLUG_GENERATION_FAILED,
  );
};

// ========================================
// GET OWNER'S BUSINESS
// ========================================

export const getMyBusiness = async (
  ownerId: string,
  selectedBusinessId?: string,
): Promise<BusinessResponse> => {
  const owned = await findBusinessByOwnerId(ownerId);
  let business = owned && (!selectedBusinessId || owned._id.toString() === selectedBusinessId) ? owned : null;

  if (!business) {
    const memberships = await BusinessMembership.find({ userId: ownerId, status: "ACTIVE", ...(selectedBusinessId ? { businessId: selectedBusinessId } : {}) }).limit(2).lean();
    if (memberships.length > 1) {
      throw new ApiError(409, "Select a business workspace before continuing.", [], "BUSINESS_SELECTION_REQUIRED");
    }
    if (memberships.length === 1) {
      business = await Business.findOne({ _id: memberships[0].businessId, isActive: true });
    }
  }

  if (!business) {
    throw new ApiError(
      404,

      BUSINESS_MESSAGES.NOT_FOUND,

      [],

      BUSINESS_ERROR_CODES.NOT_FOUND,
    );
  }

  return toBusinessResponse(business);
};

// ========================================
// UPDATE OWNER'S BUSINESS
// ========================================

export const updateMyBusiness = async (
  ownerId: string,

  input: UpdateBusinessInput,
): Promise<BusinessResponse> => {
  const fieldsToSet: Record<string, string> = {};

  const fieldsToUnset: Record<string, 1> = {};

  // Required business fields.

  if (input.name !== undefined) {
    fieldsToSet.name = input.name;
  }

  if (input.category !== undefined) {
    fieldsToSet.category = input.category;
  }

  if (input.timezone !== undefined) {
    fieldsToSet.timezone = input.timezone;
  }

  // Optional business fields.

  const optionalFields = ["description", "email", "phone", "address"] as const;

  for (const field of optionalFields) {
    const value = input[field];

    if (value === undefined) {
      continue;
    }

    if (value === null || value === "") {
      fieldsToUnset[field] = 1;

      continue;
    }

    fieldsToSet[field] = value;
  }

  const update: {
    $set?: Record<string, string>;

    $unset?: Record<string, 1>;
  } = {};

  if (Object.keys(fieldsToSet).length > 0) {
    update.$set = fieldsToSet;
  }

  if (Object.keys(fieldsToUnset).length > 0) {
    update.$unset = fieldsToUnset;
  }

  const business = await Business.findOneAndUpdate(
    {
      ownerId,

      isActive: true,
    },

    update,

    {
      returnDocument: "after",

      runValidators: true,
    },
  );

  if (!business) {
    const existingBusiness = await findBusinessByOwnerId(ownerId);

    if (!existingBusiness) {
      throw new ApiError(
        404,

        BUSINESS_MESSAGES.NOT_FOUND,

        [],

        BUSINESS_ERROR_CODES.NOT_FOUND,
      );
    }

    throw new ApiError(
      403,

      BUSINESS_MESSAGES.INACTIVE,

      [],

      BUSINESS_ERROR_CODES.INACTIVE,
    );
  }

  return toBusinessResponse(business);
};
