import type { ErrorField } from './response.js';

export class AppError extends Error {
  statusCode: number;
  errors: ErrorField[];

  constructor(statusCode: number, message: string, errors: ErrorField[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
