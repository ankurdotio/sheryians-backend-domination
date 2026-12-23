import { sendError } from './response.js';
import type { ErrorRequestHandler } from 'express';
import { AppError } from './app-error.js';

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.message, err.errors);
  } else {
    console.error(err);
    sendError(res, 500, 'Internal Server Error');
  }
};
