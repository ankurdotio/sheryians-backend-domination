import type { ErrorRequestHandler } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import type { ApiError, ApiFieldError } from "../types/api.js";
import { AppError } from "../utils/AppError.js";

/**
 * Translates request errors into the standard failure envelope.
 * @param error Error forwarded by Express.
 * @param _req Express request.
 * @param res Express response.
 * @param next Express fallback when the response has already started.
 */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let status: number;
  let message: string;
  let errors: ApiFieldError[] = [];

  if (error instanceof AppError) {
    ({ statusCode: status, message, errors } = error);
  } else if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
    status = 409;
    message = "Email already registered";
    errors = [{ field: "email", message }];
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = "Invalid field value";
    errors = [{ field: error.path, message }];
  } else if (error instanceof jwt.JsonWebTokenError) {
    status = 401;
    message = error instanceof jwt.TokenExpiredError ? "Token expired" : "Invalid token";
  } else if (error instanceof Error && "type" in error && error.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid request body";
  } else if (error instanceof Error && "type" in error && error.type === "entity.too.large") {
    status = 413;
    message = "Request body too large";
  } else {
    console.error("Unhandled request error", error);
    status = 500;
    message = "Internal server error";
  }

  const body: ApiError = { success: false, message, errors };
  if (env.nodeEnv !== "production" && error instanceof Error && error.stack) {
    body.stack = error.stack;
  }
  res.status(status).json(body);
};
