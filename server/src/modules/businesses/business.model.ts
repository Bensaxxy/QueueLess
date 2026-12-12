import { Schema, model, type Types, type HydratedDocument } from "mongoose";

import {
  BUSINESS_CATEGORIES,
  BUSINESS_CONFIG,
  type BusinessCategory,
} from "./business.constants";

export interface IBusiness {
  ownerId: Types.ObjectId;
  name: string;
  slug: string;
  category: BusinessCategory;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
  logoPublicId?: string;
  timezone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type BusinessDocument = HydratedDocument<IBusiness>;

const businessSchema = new Schema<IBusiness>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: BUSINESS_CONFIG.MIN_NAME_LENGTH,
      maxlength: BUSINESS_CONFIG.MAX_NAME_LENGTH,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      immutable: true,
      maxlength: BUSINESS_CONFIG.MAX_SLUG_LENGTH,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    category: {
      type: String,
      enum: BUSINESS_CATEGORIES,
      required: true,
      default: "OTHER",
    },

    description: {
      type: String,
      trim: true,
      maxlength: BUSINESS_CONFIG.MAX_DESCRIPTION_LENGTH,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: BUSINESS_CONFIG.MAX_PHONE_LENGTH,
    },

    address: {
      type: String,
      trim: true,
      maxlength: BUSINESS_CONFIG.MAX_ADDRESS_LENGTH,
    },

    logoUrl: {
      type: String,
      trim: true,
    },

    logoPublicId: {
      type: String,
      trim: true,
      select: false,
    },

    timezone: {
      type: String,
      required: true,
      default: BUSINESS_CONFIG.DEFAULT_TIMEZONE,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "businesses",

    toJSON: {
      transform: (_document, result) => {
        delete (result as Partial<IBusiness>).logoPublicId;

        return result;
      },
    },
  },
);

businessSchema.index({ ownerId: 1 }, { unique: true });

businessSchema.index({ slug: 1 }, { unique: true });

businessSchema.index({
  category: 1,
  isActive: 1,
});

export const Business = model<IBusiness>("Business", businessSchema);
