import mongoose, {
  Schema,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

import { SERVICE_CONFIG } from "./service.constants";

export interface IService {
  businessId: Types.ObjectId;

  name: string;

  description?: string | null;

  estimatedDuration: number;

  isActive: boolean;

  createdAt: Date;

  updatedAt: Date;
}

export type ServiceDocument = HydratedDocument<IService>;

const serviceSchema = new Schema<IService>(
  {
    businessId: {
      type: Schema.Types.ObjectId,

      ref: "Business",

      required: true,

      immutable: true,
    },

    name: {
      type: String,

      required: true,

      trim: true,

      minlength: SERVICE_CONFIG.MIN_NAME_LENGTH,

      maxlength: SERVICE_CONFIG.MAX_NAME_LENGTH,
    },

    description: {
      type: String,

      trim: true,

      maxlength: SERVICE_CONFIG.MAX_DESCRIPTION_LENGTH,

      default: null,
    },

    estimatedDuration: {
      type: Number,

      required: true,

      min: SERVICE_CONFIG.MIN_DURATION,

      max: SERVICE_CONFIG.MAX_DURATION,

      validate: {
        validator: Number.isInteger,

        message: "Estimated duration must be a whole number.",
      },
    },

    isActive: {
      type: Boolean,

      default: true,

      required: true,
    },
  },
  {
    timestamps: true,

    versionKey: false,

    toJSON: {
      transform: (_document, result) => {
        const { _id, ...service } = result;

        return {
          ...service,

          id: _id.toString(),
        };
      },
    },
  },
);

// Prevent duplicate service names within a business.

serviceSchema.index(
  {
    businessId: 1,
    name: 1,
  },
  {
    unique: true,

    collation: {
      locale: "en",
      strength: 2,
    },
  },
);

// Support service availability filtering.

serviceSchema.index({
  businessId: 1,
  isActive: 1,
});

// Support default service listing order.

serviceSchema.index({
  businessId: 1,
  createdAt: -1,
});

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", serviceSchema);
