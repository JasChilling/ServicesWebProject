import * as dotenv from 'dotenv';

dotenv.config({ quiet: true });

const defaultCorsOrigins = ['http://localhost:4200', 'https://studio.apollographql.com'];
const parsedCorsOrigins = (process.env.CORS_ORIGIN ?? defaultCorsOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://traffic_user:traffic_pass@localhost:5432/traffic_db',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  corsOrigin: process.env.CORS_ORIGIN ?? defaultCorsOrigins.join(','),
  corsOrigins: parsedCorsOrigins
};
