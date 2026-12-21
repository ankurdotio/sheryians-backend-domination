import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { PublicUser, TokenPair, TokenUser } from "../types/user.js";

export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

/**
 * Signs a 15-minute access JWT and a seven-day refresh JWT with distinct secrets.
 * @param user Public profile for access claims and identity for refresh claims.
 * @returns A new token pair.
 */
export function signTokenPair({ id, email, name }: PublicUser): TokenPair {
  return {
    accessToken: jwt.sign({ id, email, name }, env.accessTokenSecret, {
      algorithm: "HS256",
      expiresIn: "15m",
      jwtid: randomUUID(),
    }),
    refreshToken: jwt.sign({ id, email }, env.refreshTokenSecret, {
      algorithm: "HS256",
      expiresIn: REFRESH_TOKEN_TTL_SECONDS,
      jwtid: randomUUID(),
    }),
  };
}

function verifyToken(token: string, secret: string): TokenUser & { name: unknown } {
  const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (typeof payload === "string" || typeof payload.id !== "string" ||
      typeof payload.email !== "string" || typeof payload.exp !== "number") {
    throw new jwt.JsonWebTokenError("Invalid token claims");
  }
  return { id: payload.id, email: payload.email, name: payload.name };
}

/**
 * Verifies an access JWT.
 * @param token Bearer token.
 * @returns Verified public profile.
 * @throws If the token is expired or invalid.
 */
export function verifyAccessToken(token: string): PublicUser {
  const { id, email, name } = verifyToken(token, env.accessTokenSecret);
  if (typeof name !== "string" || !name.trim()) {
    throw new jwt.JsonWebTokenError("Invalid access token claims");
  }
  return { id, email, name };
}

/**
 * Verifies a refresh JWT.
 * @param token Refresh cookie value.
 * @returns Verified user identity.
 * @throws If the token is expired or invalid.
 */
export function verifyRefreshToken(token: string): TokenUser {
  const { id, email } = verifyToken(token, env.refreshTokenSecret);
  return { id, email };
}

export function createMagicLinkToken(email: string): string {
  const token = jwt.sign({ email }, env.magicLinkSecret, {
    expiresIn: "15m",
  });
  return token;
}

export function verifyMagicLinkToken(token: string): { email: string } {
  const payload = jwt.verify(token, env.magicLinkSecret);
  if (typeof payload === "string" || typeof payload.email !== "string") {
    throw new jwt.JsonWebTokenError("Invalid magic link token claims");
  }
  return { email: payload.email };
}
