import { config } from "dotenv";

config({ quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) throw new Error(`${name} is required`);
  return value;
}

function tokenSecret(name: string): string {
  const value = required(name);
  if (Buffer.byteLength(value) < 32) {
    throw new Error(`${name} must be at least 32 bytes`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? "development";
if (nodeEnv !== "development" && nodeEnv !== "production" && nodeEnv !== "test") {
  throw new Error("NODE_ENV must be development, production, or test");
}

const port = Number(process.env.PORT ?? "3000");
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer from 1 to 65535");
}

const mongoUri = required("MONGODB_URI");
if (!/^mongodb(?:\+srv)?:\/\/\S+$/.test(mongoUri)) {
  throw new Error("MONGODB_URI must be a MongoDB connection string");
}

const accessTokenSecret = tokenSecret("ACCESS_TOKEN_SECRET");
const refreshTokenSecret = tokenSecret("REFRESH_TOKEN_SECRET");
if (accessTokenSecret === refreshTokenSecret) {
  throw new Error("Access and refresh token secrets must be different");
}

const MAIL_USER = required("MAIL_USER");
const GOOGLE_CLIENT_ID = required("GOOGLE_CLIENT_ID");
const GOOGLE_CLIENT_SECRET = required("GOOGLE_CLIENT_SECRET");
const GOOGLE_REFRESH_TOKEN = required("GOOGLE_REFRESH_TOKEN");

export const env = Object.freeze({
  nodeEnv,
  port,
  mongoUri,
  accessTokenSecret,
  refreshTokenSecret,
  MAIL_USER,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REFRESH_TOKEN,
  magicLinkSecret: tokenSecret("MAGIC_LINK_SECRET")
});
