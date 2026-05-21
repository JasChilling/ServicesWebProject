import type { Request } from 'express';
import type { User } from '../models/user.model.js';
import { getUserFromToken } from '../services/auth.service.js';

export type GraphQLContext = {
  user: User | null;
};

export async function buildContext(req: Request): Promise<GraphQLContext> {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;

  return {
    user: await getUserFromToken(token)
  };
}
