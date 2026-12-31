import type { Request, Response } from "express";

import {
  createBusiness,
  getMyBusiness,
  updateMyBusiness,
} from "./business.service";

import { BUSINESS_MESSAGES } from "./business.constants";

import type {
  CreateBusinessInput,
  UpdateBusinessInput,
} from "./business.validation";

import { ApiResponse } from "../../utils/api-response";

import { ApiError } from "../../utils/api-error";

// ========================================
// GET AUTHENTICATED OWNER
// ========================================

const getOwnerId = (req: Request): string => {
  if (!req.user?.userId) {
    throw new ApiError(
      401,

      "Authentication required.",
    );
  }

  return req.user.userId;
};

// ========================================
// CREATE BUSINESS
// ========================================

export const createBusinessController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const ownerId = getOwnerId(req);

  const input = req.body as CreateBusinessInput;

  const business = await createBusiness(
    ownerId,

    input,
  );

  res.setHeader(
    "Cache-Control",

    "no-store",
  );

  res.status(201).json(
    new ApiResponse(
      201,

      BUSINESS_MESSAGES.CREATED,

      {
        business,
      },
    ),
  );
};

// ========================================
// GET MY BUSINESS
// ========================================

export const getMyBusinessController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const ownerId = getOwnerId(req);

  const business = await getMyBusiness(ownerId, req.get("x-business-id") ?? undefined);

  res.setHeader(
    "Cache-Control",

    "no-store",
  );

  res.status(200).json(
    new ApiResponse(
      200,

      BUSINESS_MESSAGES.FETCHED,

      {
        business,
      },
    ),
  );
};

// ========================================
// UPDATE MY BUSINESS
// ========================================

export const updateMyBusinessController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const ownerId = getOwnerId(req);

  const input = req.body as UpdateBusinessInput;

  const business = await updateMyBusiness(
    ownerId,

    input,
  );

  res.setHeader(
    "Cache-Control",

    "no-store",
  );

  res.status(200).json(
    new ApiResponse(
      200,

      BUSINESS_MESSAGES.UPDATED,

      {
        business,
      },
    ),
  );
};
