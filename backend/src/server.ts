import http from 'http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { mountGraphQL } from './graphql/server.js';
import { configureRealtime } from './sockets/realtime.js';

const app = createApp();
const server = http.createServer(app);

configureRealtime(server);
await mountGraphQL(app);

server.listen(env.port, () => {
  console.log(`API ready on http://localhost:${env.port}/graphql`);
});
