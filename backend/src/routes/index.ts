import { Router } from 'express';
import { geocodingRoutes } from './geocoding.routes.js';
import { healthRoutes } from './health.routes.js';

export const routes = Router();

routes.use(healthRoutes);
routes.use(geocodingRoutes);
