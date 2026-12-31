import type { Request, Response } from "express";
import { z } from "zod";
import { User } from "../users/user.model";
import { ApiError } from "../../utils/api-error";
import { ApiResponse } from "../../utils/api-response";

const themeSchema = z.object({ themePreference: z.enum(["LIGHT", "DARK", "SYSTEM"]) });

const authenticatedUserId = (req: Request): string => {
  if (!req.user?.userId) throw new ApiError(401, "Authentication is required.");
  return req.user.userId;
};

export const getThemePreferenceController = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findById(authenticatedUserId(req)).select("themePreference").lean();
  if (!user) throw new ApiError(401, "Account is unavailable.");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(new ApiResponse(200, "Appearance preference retrieved.", { themePreference: user.themePreference ?? "SYSTEM" }));
};

export const updateThemePreferenceController = async (req: Request, res: Response): Promise<void> => {
  const parsed = themeSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, "Choose Light, Dark or System appearance.", parsed.error.issues, "INVALID_THEME_PREFERENCE");
  const user = await User.findByIdAndUpdate(authenticatedUserId(req), { $set: { themePreference: parsed.data.themePreference } }, { new: true, runValidators: true }).select("themePreference");
  if (!user) throw new ApiError(401, "Account is unavailable.");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(new ApiResponse(200, "Appearance preference updated.", { themePreference: user.themePreference }));
};
