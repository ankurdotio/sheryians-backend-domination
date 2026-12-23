import type { Response } from 'express';

export function sendSuccess(
  res: Response,
  status: number,
  message: string,
  data?: unknown,
) {
  res.status(status).json({
    message,
    data,
  });
}

export interface ErrorField {
  field: string;
  message: string;
}

export function sendError(
  res: Response,
  status: number,
  message: string,
  errors?: ErrorField[],
) {
  const errorObj: { errors?: ErrorField[] } = {};

  if (errors && errors.length > 0) {
    errorObj['errors'] = errors;
  }

  res.status(status).json({
    message,
    ...errorObj,
  });
}
