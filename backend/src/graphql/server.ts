import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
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
  const allowedOrigins = new Set(env.corsOrigins);

  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    introspection: true,
    plugins: [
      ApolloServerPluginLandingPageLocalDefault({
        embed: false,
        footer: false
      })
    ]
  });

  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>({
      origin: (origin, callback) => {
        if (!origin || (typeof origin === 'string' && allowedOrigins.has(origin))) {
          callback(null, true);
          return;
        }

        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }: { req: express.Request }) => buildContext(req)
    })
  );
}
