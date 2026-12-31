import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env";

import routes from "./routes";

import { errorHandler } from "./middleware/error.middleware";

import { notFoundHandler } from "./middleware/not-found.middleware";

import { validateOrigin } from "./middleware/origin.middleware";

import { ApiResponse } from "./utils/api-response";

const app = express();

// ========================================
// APPLICATION CONFIGURATION
// ========================================

app.disable("x-powered-by");

// ========================================
// SECURITY MIDDLEWARE
// ========================================

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization", "X-Ticket-Access-Token", "X-Business-Id", "X-Request-Id"],
  }),
);

// ========================================
// REQUEST PARSING
// ========================================

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,

    limit: "1mb",
  }),
);

app.use(cookieParser());

// ========================================
// REQUEST LOGGING
// ========================================

if (env.NODE_ENV !== "test") {
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));
}

// ========================================
// ROOT ENDPOINT
// ========================================

app.get("/", (_req, res) => {
  res.status(200).json(
    new ApiResponse(200, "Welcome to QueueLess API", {
      version: "1.0.0",

      health: "/api/v1/health",
    }),
  );
});

// ========================================
// API ROUTES
// ========================================

app.use(
  "/api/v1",

  validateOrigin,

  routes,
);

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFoundHandler);

app.use(errorHandler);

export default app;
