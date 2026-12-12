import { User } from "../users/user.model";

import { ApiError } from "../../utils/api-error";

import { ACCOUNT_MESSAGES } from "./account.constants";

import type { UpdateAccountProfileInput } from "./account.validation";

const getActiveAccount = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, ACCOUNT_MESSAGES.ACCOUNT_NOT_FOUND);
  }

  if (!user.isActive) {
    throw new ApiError(403, ACCOUNT_MESSAGES.ACCOUNT_INACTIVE);
  }

  if (!user.isEmailVerified) {
    throw new ApiError(
      403,
      ACCOUNT_MESSAGES.EMAIL_NOT_VERIFIED,
      [],
      "EMAIL_NOT_VERIFIED",
    );
  }

  return user;
};

type AccountDocument = Awaited<ReturnType<typeof getActiveAccount>>;

const toAccountResponse = (user: AccountDocument) => ({
  id: user._id.toString(),

  firstName: user.firstName,

  lastName: user.lastName,

  email: user.email,

  role: user.role,

  avatarUrl: user.avatarUrl ?? null,

  isActive: user.isActive,

  isEmailVerified: user.isEmailVerified,

  lastLoginAt: user.lastLoginAt?.toISOString() ?? null,

  createdAt: user.createdAt.toISOString(),

  updatedAt: user.updatedAt.toISOString(),
});

export const getAccountProfile = async (userId: string) => {
  const user = await getActiveAccount(userId);

  return toAccountResponse(user);
};

export const updateAccountProfile = async (
  userId: string,
  input: UpdateAccountProfileInput,
) => {
  const updates: {
    firstName?: string;
    lastName?: string;
  } = {};

  if (input.firstName !== undefined) {
    updates.firstName = input.firstName;
  }

  if (input.lastName !== undefined) {
    updates.lastName = input.lastName;
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,

      isActive: true,

      isEmailVerified: true,
    },
    {
      $set: updates,
    },
    {
      returnDocument: "after",

      runValidators: true,
    },
  );

  if (!user) {
    await getActiveAccount(userId);

    throw new ApiError(409, "Unable to update your profile. Please try again.");
  }

  return toAccountResponse(user);
};
