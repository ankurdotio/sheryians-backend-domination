import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { CookieOptions, Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";
import { env } from "../config/env.js";
import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../DAO/user.dao.js";
import type { LoginInput, PublicUser, RegisterInput, User } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { REFRESH_TOKEN_TTL_SECONDS, signTokenPair, verifyRefreshToken, createMagicLinkToken, verifyMagicLinkToken } from "../utils/jwt.js";
import { sendMail } from "../utils/mailer.js";


const COOKIE_NAME = "refreshToken";
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
};

function toPublicUser(user: User): PublicUser {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function readRefreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies?.[COOKIE_NAME];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function issueSession(
  res: Response,
  user: PublicUser,
  status: number,
  message: string,
): void {
  const { accessToken, refreshToken } = signTokenPair(user);

  res.set("Cache-Control", "no-store");
  res.cookie(COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });
  sendSuccess(res, status, message, { user, accessToken });
}

/**
 * Creates a user and starts their first session.
 * @param req Request with validated registration data.
 * @param res Express response.
 * @throws If the account cannot be saved.
 */
export const register = asyncHandler(async (req, res) => {
  const input = matchedData<RegisterInput>(req);
  const user = await createUser(input);
  issueSession(res, toPublicUser(user), 201, "Registration successful");
});

/**
 * Verifies credentials and issues a cookie-only refresh session.
 * @param req Request with login credentials.
 * @param res Express response.
 * @throws {AppError} If the credentials are invalid.
 */
export const login = asyncHandler(async (req, res) => {
  if (!validationResult(req).isEmpty()) throw new AppError(401, "Invalid credentials");

  const { email, password } = matchedData<LoginInput>(req);
  const user = await findUserByEmail(email);
  const matches = user
    ? await user.comparePassword(password)
    : false;
  if (!user || !matches) throw new AppError(401, "Invalid credentials");

  issueSession(res, toPublicUser(user), 200, "Login successful");
});

/**
 * Issues a new token pair from a valid refresh cookie without revoking the old token.
 * @param req Request with the current refresh cookie.
 * @param res Express response.
 * @throws If the cookie is missing, invalid, expired, or its user no longer exists.
 */
export const refresh = asyncHandler(async (req, res) => {
  const token = readRefreshCookie(req);
  if (!token) throw new AppError(401, "Refresh token required");

  const { id } = verifyRefreshToken(token);
  const user = await findUserById(id);
  if (!user) throw new AppError(401, "Invalid refresh session");

  issueSession(res, toPublicUser(user), 200, "Session refreshed");
});

/**
 * Clears the refresh cookie without server-side token revocation.
 * @param req Request with an optional refresh cookie.
 * @param res Express response.
 * @throws If a supplied token is invalid.
 */
export const logout = asyncHandler(async (req, res) => {
  const token = readRefreshCookie(req);
  if (token) {
    verifyRefreshToken(token);
  }

  res.clearCookie(COOKIE_NAME, cookieOptions);
  sendSuccess(res, 200, "Logout successful", {});
});

/**
 * Returns the public profile of the bearer-authenticated user.
 * @param req Request with the authenticated user.
 * @param res Express response.
 * @throws {AppError} If no authenticated user is attached.
 */
export const me = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError(401, "Access token required");

  res.set("Cache-Control", "no-store");
  sendSuccess(res, 200, "Profile retrieved", { user: req.user });
});


/**
 * Sends a magic link to the user's email for passwordless login.
 * @param req Request with the user's email.
 * @param res Express response.
 * @throws {AppError} If the email is invalid or sending the magic link fails.
 */
export const sendMagicLink = asyncHandler(async (req, res) => {
  const { email } = matchedData<{ email: string }>(req);
  const token = createMagicLinkToken(email);
  await sendMail({
    to: email,
    subject: "Use Link to Authenticate",
    html: `<p>Click <a href="http://localhost:3000/api/v1/auth/magic-link/verify?token=${token}">here</a> to Authenticate.</p>`
  });

  sendSuccess(res, 200, "Magic link sent", {});
});


/**
 * Verifies the magic link token and logs in the user.
 * @param req Request with the magic link token in the query.
 * @param res Express response.
 * @throws {AppError} If the token is missing, invalid, expired, or the user no longer exists.
 */
export const verifyMagicLink = asyncHandler(async (req, res) => {
  const { token } = matchedData<{ token: string }>(req, { locations: ["query"] });
  const { email } = verifyMagicLinkToken(token);
  let user = await findUserByEmail(email);
  if (!user) user =  await createUser({
    email,
    name: email.toString().split("@")[0]
  });

  issueSession(res, toPublicUser(user), 200, "Login successful");
});