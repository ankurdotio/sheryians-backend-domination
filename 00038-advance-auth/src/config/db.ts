import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Opens the configured MongoDB connection before the HTTP server starts.
 * @returns A promise that resolves once MongoDB is connected.
 * @throws If MongoDB cannot be reached or the connection is rejected.
 */
export async function connectDb(): Promise<void> {
  await mongoose.connect(env.mongoUri);
}
