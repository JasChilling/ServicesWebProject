import type { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { env } from '../config/env.js';

let io: SocketServer | null = null;

export function configureRealtime(server: HttpServer) {
  io = new SocketServer(server, {
    cors: {
      origin: env.corsOrigin,
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    socket.emit('connected', { ok: true });
  });

  return io;
}

export function emitRealtime(event: string, payload: unknown) {
  io?.emit(event, payload);
}
