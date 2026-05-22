import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { requestLogger } from './middlewares/request-logger.middleware.js';
import { routes } from './routes/index.js';

export function createApp() {
  const app = express();
  const allowedOrigins = new Set(env.corsOrigins);
  const helmetMiddleware = helmet();

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true
    })
  );
  app.use((req, res, next) => {
    if (req.path.startsWith('/graphql')) {
      next();
      return;
    }

    helmetMiddleware(req, res, next);
  });
  app.use(express.json());
  app.use(requestLogger);
  app.use(routes);
  app.use(errorMiddleware);

  return app;
}
