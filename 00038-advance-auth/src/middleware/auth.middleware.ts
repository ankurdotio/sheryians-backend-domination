import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

/**
 * Authenticates a bearer JWT without a database lookup.
 * @param req Request with the Authorization header.
 * @param _res Express response.
 * @param next Next middleware.
 * @throws If the token is missing, invalid, or expired.
 */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") ?? "")?.[1];
  if (!token) throw new AppError(401, "Access token required");

  req.user = verifyAccessToken(token);
  next();
};
