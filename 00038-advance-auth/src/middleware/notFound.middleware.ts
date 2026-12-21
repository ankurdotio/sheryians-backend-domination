import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

/**
 * Forwards unmatched requests to the error middleware.
 * @throws {AppError} A route-not-found error.
 */
export const notFound: RequestHandler = () => {
  throw new AppError(404, "Route not found");
};
