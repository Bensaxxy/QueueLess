
import mongoose from "mongoose";

import { env } from "./env";

mongoose.set("bufferCommands", false);
mongoose.set("autoCreate", false);
mongoose.set("autoIndex", false);

mongoose.connection.on("connected", () => {
  console.log("MongoDB connected successfully");
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected successfully");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error);
});

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      autoCreate: false,
      autoIndex: false,
    });

    console.log(
      `Database: ${mongoose.connection.name}`
    );

    console.log(
      `Database host: ${mongoose.connection.host}`
    );
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);

    throw error;
  }
};

export const disconnectDatabase =
  async (): Promise<void> => {
    await mongoose.disconnect();
  };

export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export default mongoose;
