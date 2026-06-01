import { Server } from 'socket.io';

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Allow all in dev, can restrict in production
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Join a specific queue's room
    socket.on('join_queue_room', (queueId) => {
      socket.join(queueId);
      console.log(`[Socket] Client ${socket.id} joined room: queue_${queueId}`);
    });

    // Leave a specific queue's room
    socket.on('leave_queue_room', (queueId) => {
      socket.leave(queueId);
      console.log(`[Socket] Client ${socket.id} left room: queue_${queueId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized!');
  }
  return io;
};

// Utility to broadcast updates to a specific queue's room
export const notifyQueueUpdate = (queueId, eventType, data) => {
  if (io) {
    io.to(queueId).emit(eventType, data);
    console.log(`[Socket] Broadcasted event '${eventType}' to room 'queue_${queueId}'`);
  }
};
