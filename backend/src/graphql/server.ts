import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import type { Express } from 'express';
import cors from 'cors';
import express from 'express';
import { env } from '../config/env.js';
import type { GraphQLContext } from './context.js';
import { buildContext } from './context.js';
import { resolvers } from './resolvers.js';
import { typeDefs } from './typeDefs.js';

export async function mountGraphQL(app: Express) {
  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers
  });

  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>({
      origin: env.corsOrigin,
      credentials: true
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }: { req: express.Request }) => buildContext(req)
    })
  );
}
