import type { ErrorRequestHandler } from 'express';
import { AppError } from '../shared/errors.js';

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const code = error instanceof AppError ? error.code : 'INTERNAL_SERVER_ERROR';

  res.status(statusCode).json({
    message: error.message ?? 'Unexpected server error',
    code
  });
};
