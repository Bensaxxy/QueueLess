import { Types } from "mongoose";

import { User } from "./user.model";
import { UserRole } from "../../types/enums";

interface CreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
}

export const createUser = async (input: CreateUserInput) => {
  return User.create({
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    passwordHash: input.passwordHash,
    role: UserRole.BUSINESS_OWNER,
    isActive: true,
    isEmailVerified: false,
  });
};

export const findUserByEmail = async (email: string) => {
  return User.findOne({
    email: email.trim().toLowerCase(),
  });
};

export const findUserByEmailWithPassword = async (email: string) => {
  return User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+passwordHash");
};

export const findUserById = async (userId: string | Types.ObjectId) => {
  return User.findById(userId);
};

export const updateLastLogin = async (
  userId: string | Types.ObjectId,
): Promise<void> => {
  await User.updateOne(
    {
      _id: userId,
    },
    {
      $set: {
        lastLoginAt: new Date(),
      },
    },
  );
};
