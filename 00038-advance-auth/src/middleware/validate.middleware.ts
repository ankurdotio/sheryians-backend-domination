import type { RequestHandler } from "express";
import { validationResult } from "express-validator";
import { AppError } from "../utils/AppError.js";

/**
 * Continues only if all request validation chains passed.
 * @param req Request with validation results.
 * @param _res Express response.
 * @param next Next middleware.
 * @throws {AppError} If request validation fails.
 */
export const validate: RequestHandler = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array({ onlyFirstError: true }).map((error) => ({
      field: error.type === "field" ? error.path : "request",
      message: String(error.msg),
    }));
    throw new AppError(422, "Validation failed", errors);
  }
  next();
};
