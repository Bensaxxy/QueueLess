import { Schema, model } from "mongoose";

import { UserRole } from "../../types/enums";

export interface IUser {
  firstName: string;

  lastName: string;

  email: string;

  passwordHash: string;

  role: UserRole;

  avatarUrl?: string;
  avatarPublicId?: string;
  isActive: boolean;

  isEmailVerified: boolean;

  authVersion: number;

  themePreference: "LIGHT" | "DARK" | "SYSTEM";

  lastLoginAt?: Date;

  createdAt: Date;

  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,

      required: true,

      trim: true,

      maxlength: 50,
    },

    lastName: {
      type: String,

      required: true,

      trim: true,

      maxlength: 50,
    },

    email: {
      type: String,

      required: true,

      unique: true,

      lowercase: true,

      trim: true,

      maxlength: 254,
    },

    passwordHash: {
      type: String,

      required: true,

      select: false,
    },

    role: {
      type: String,

      enum: Object.values(UserRole),

      default: UserRole.BUSINESS_OWNER,
    },

    avatarUrl: {
      type: String,

      default: undefined,
    },

    avatarPublicId: {
      type: String,
      trim: true,
      select: false,
    },

    isActive: {
      type: Boolean,

      default: true,
    },

    isEmailVerified: {
      type: Boolean,

      default: false,
    },

    authVersion: {
      type: Number,

      default: 0,

      min: 0,

      validate: Number.isSafeInteger,
    },

    themePreference: {
      type: String,
      enum: ["LIGHT", "DARK", "SYSTEM"],
      default: "SYSTEM",
      required: true,
    },

    lastLoginAt: {
      type: Date,

      default: undefined,
    },
  },

  {
    timestamps: true,

    versionKey: false,

    toJSON: {
      transform: (_document, returnedObject) => {
        Reflect.deleteProperty(returnedObject, "passwordHash");

        Reflect.deleteProperty(returnedObject, "authVersion");

        return returnedObject;
      },
    },
  },
);

export const User = model<IUser>(
  "User",

  userSchema,
);
