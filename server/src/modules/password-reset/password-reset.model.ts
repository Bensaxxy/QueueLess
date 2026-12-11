import { Schema, model, Types } from "mongoose";

export interface IPasswordReset {
  userId: Types.ObjectId;

  tokenHash: string;

  expiresAt: Date;

  usedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

const passwordResetSchema = new Schema<IPasswordReset>(
  {
    userId: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,

      unique: true,
    },

    tokenHash: {
      type: String,

      required: true,

      unique: true,

      select: false,

      minlength: 64,

      maxlength: 64,
    },

    expiresAt: {
      type: Date,

      required: true,
    },

    usedAt: {
      type: Date,

      default: null,
    },
  },

  {
    timestamps: true,

    versionKey: false,

    toJSON: {
      transform: (_document, returnedObject) => {
        Reflect.deleteProperty(returnedObject, "tokenHash");

        return returnedObject;
      },
    },
  },
);

// Automatically remove expired reset records.

passwordResetSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);

export const PasswordReset = model<IPasswordReset>(
  "PasswordReset",
  passwordResetSchema,
);
