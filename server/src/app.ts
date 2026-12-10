import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env";
import routes from "./routes";

import { errorHandler } from "./middleware/error.middleware";
import { notFoundHandler } from "./middleware/not-found.middleware";

import { ApiResponse } from "./utils/api-response";

const app = express();

// Disable Express identification
app.disable("x-powered-by");

// Security middleware
app.use(helmet());

// Cross-origin resource sharing
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Request body parsing
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

// Cookie parsing
app.use(cookieParser());

// Request logging
if (env.NODE_ENV !== "test") {
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));
}

// Root endpoint
app.get("/", (_req, res) => {
  res.status(200).json(
    new ApiResponse(200, "Welcome to QueueLess API", {
      version: "1.0.0",
      health: "/api/v1/health",
    }),
  );
});

// Versioned API routes
app.use("/api/v1", routes);

// Handle unknown routes
app.use(notFoundHandler);

// Centralized error handling
app.use(errorHandler);

export default app;
