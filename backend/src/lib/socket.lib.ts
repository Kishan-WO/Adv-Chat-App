import type { Server as HttpServer } from 'node:http';

import { Server, type Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import cookie from 'cookie';

import envConfig from '@/config/env.config.js';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

let io: Server | null = null;

export const getIO = (): Server => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

export const initializeSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: envConfig.CLIENT_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;
      if (!rawCookie) {
        next(new Error('Unauthorized'));
        return;
      }

      const { accessToken } = cookie.parse(rawCookie);
      if (!accessToken) {
        next(new Error('Unauthorized'));
        return;
      }

      const decoded = jwt.verify(accessToken, envConfig.JWT_SECRET) as {
        userId: string;
      };
      socket.userId = decoded.userId;

      next();
    } catch (e) {
      console.error('[Socket auth error]', e);
      next(new Error('Unauthorized'));
    }
  });

  return io;
};
