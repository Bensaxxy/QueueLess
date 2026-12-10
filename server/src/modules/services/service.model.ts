import { Schema, model, Types } from "mongoose";

export interface IService {
  businessId: Types.ObjectId;
  name: string;
  description?: string;
  estimatedDuration: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    estimatedDuration: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
      validate: {
        validator: Number.isInteger,
        message: "Duration must be a whole number",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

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

export const Service = model<IService>("Service", serviceSchema);
