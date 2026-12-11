
import {
  Schema,
  model,
  Types,
} from "mongoose";

export interface IEmailVerification {
  userId: Types.ObjectId;

  email: string;

  tokenHash: string;

  expiresAt: Date;

  lastSentAt: Date;

  usedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

const emailVerificationSchema =
  new Schema<IEmailVerification>(
    {
      userId: {
        type: Schema.Types.ObjectId,

        ref: "User",

        required: true,

        unique: true,
      },

      email: {
        type: String,

        required: true,

        lowercase: true,

        trim: true,

        maxlength: 254,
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

      lastSentAt: {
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
        transform: (
          _document,
          returnedObject
        ) => {
          Reflect.deleteProperty(
            returnedObject,
            "tokenHash"
          );

          return returnedObject;
        },
      },
    }
  );

// Automatically delete expired records.

emailVerificationSchema.index(
  {
    expiresAt: 1,
  },

  {
    expireAfterSeconds: 0,
  }
);

export const EmailVerification =
  model<IEmailVerification>(
    "EmailVerification",

    emailVerificationSchema
  );
