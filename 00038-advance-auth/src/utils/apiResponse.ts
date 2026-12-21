import type { Response } from "express";
import type { ApiSuccess } from "../types/api.js";

/**
 * Sends the standard success envelope.
 * @param res Express response.
 * @param statusCode HTTP status code.
 * @param message Public success message.
 * @param data Response payload.
 */
export function sendSuccess<T>(res: Response, statusCode: number, message: string, data: T): void {
  const body: ApiSuccess<T> = { success: true, message, data };
  res.status(statusCode).json(body);
}
