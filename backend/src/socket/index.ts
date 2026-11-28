/**
 * @file        index.ts
 * @owner       IT + Networking Team (shared)
 * @description Socket connection entry handler managing validations and namespaces bindings.
 * @depends     backend/src/middleware/auth.ts, backend/src/socket/chatHandler.ts
 * @todo        Verify authentication details matching token configurations parameters.
 */

import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { initChatSocket } from './chatSocket';
import { initNotificationSocket } from './notificationHandler';

let io: Server | null = null;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-jwt-secret-change-me';

/**
 * Initialize Socket.IO server with all event handlers
 */
export const initializeSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling'],
    pingInterval: 25000,
    pingTimeout: 60000
  });

  // Middleware: Verify JWT token on socket handshake
  io.use((socket: Socket, next) => {
    const token =
      (socket.handshake.auth?.token as string) ||
      (socket.handshake.headers?.authorization?.replace('Bearer ', '') as string);

    if (!token) {
      return next(new Error('Unauthorized: Missing authentication token'));
    }

    try {
      const payload = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
      socket.data.userId = payload.userId;
      socket.data.role = payload.role;
      next();
    } catch {
      return next(new Error('Unauthorized: Invalid or expired token'));
    }
  });

  // Initialize chat socket handlers
  initChatSocket(io);

  // Initialize notification socket handlers
  initNotificationSocket(io);

  console.log('[Socket.IO] Initialized and ready to accept connections');

  return io;
};

/**
 * Get Socket.IO instance (singleton pattern)
 */
export const getIo = (): Server | null => {
  if (!io) {
    console.warn('[Socket.IO] Instance not initialized. Call initializeSocket first.');
  }
  return io;
};

/**
 * Broadcast message to specific room
 */
export const broadcastToRoom = (roomId: string, event: string, data: any) => {
  if (io) {
    io.to(roomId).emit(event, data);
  }
};

/**
 * Send message to specific user
 */
export const sendToUser = (userId: string, event: string, data: any) => {
  if (io) {
    io.to(userId).emit(event, data);
  }
};

/**
 * Broadcast to all connected clients
 */
export const broadcastAll = (event: string, data: any) => {
  if (io) {
    io.emit(event, data);
  }
};

export default io;
