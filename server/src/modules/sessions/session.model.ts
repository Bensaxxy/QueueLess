import { Schema, model, Types } from "mongoose";

export interface ISession {
  userId: Types.ObjectId;

  refreshTokenHash: string;

  userAgent?: string;
  ipAddress?: string;

  lastUsedAt: Date;

  expiresAt: Date;
  absoluteExpiresAt: Date;

  isRevoked: boolean;
  revokedAt?: Date;
  revokedReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    userAgent: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    ipAddress: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    absoluteExpiresAt: {
      type: Date,
      required: true,
    },

    isRevoked: {
      type: Boolean,
      default: false,
    },

    revokedAt: {
      type: Date,
    },

    revokedReason: {
      type: String,
      maxlength: 200,
    },
  },
  {
    timestamps: true,
    versionKey: false,

    toJSON: {
      transform: (_doc, ret) => {
        Reflect.deleteProperty(ret, "refreshTokenHash");

        return ret;
      },
    },
  },
);

// Automatically remove expired sessions.
sessionSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);

// Efficiently retrieve a user's sessions.
sessionSchema.index({
  userId: 1,
  isRevoked: 1,
  expiresAt: 1,
});

export const Session = model<ISession>("Session", sessionSchema);
