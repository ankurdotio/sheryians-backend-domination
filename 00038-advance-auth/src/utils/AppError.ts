import type { ApiFieldError } from "../types/api.js";

export class AppError extends Error {
  readonly isOperational = true;

  /**
   * Builds a client-facing HTTP error.
   * @param statusCode HTTP status code.
   * @param message Public error description.
   * @param errors Optional field errors.
   */
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "AppError";
  }
}
