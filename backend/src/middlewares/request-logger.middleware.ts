import type { RequestHandler } from 'express';

export const requestLogger: RequestHandler = (req, _res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`${req.method} ${req.path}`);
  }

  next();
};
