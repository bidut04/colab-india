import { Server } from 'socket.io';
import mongoose from 'mongoose';
import userModel from './models/userModels.js';

let io;
const socketIdMap = new Map();

const initializeSocket = (server) => {
  const allowedOrigins = ['http://localhost:5173'];

  console.log('⚙️ [Server] Initializing Socket.IO server...');
  io = new Server(server, {
    path: '/socket.io',
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`🟢 [Server] Socket connected: ${socket.id}`);

    // Debug every event received
    socket.onAny((event, ...args) => {
      console.log(`📨 [Server] Event '${event}' =>`, args);
    });

    // User registers socket
    socket.on('join', async ({ userId, userType, userName }, callback) => {
      console.log(`🔗 [join] socket.id: ${socket.id}, userId: ${userId}, userType: ${userType}, userName: ${userName}`);

      if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        return callback?.({ success: false, error: 'Invalid or missing userId' });
      }

      try {
        const updatedUser = await userModel.findByIdAndUpdate(
          userId,
          { socketId: socket.id },
          { new: true }
        );

        if (!updatedUser) {
          return callback?.({ success: false, error: 'User not found' });
        }

        socketIdMap.set(userId.toString(), socket.id);
        console.log(`💾 [join] Updated user ${userId} with socketId ${socket.id}`);
        callback?.({ success: true, socketId: socket.id });
      } catch (err) {
        console.error('❌ [join] Error updating socketId in DB:', err);
        callback?.({ success: false, error: err.message });
      }
    });

    // Join room
    socket.on('joinRoom', async (roomId, userId) => {
      if (!roomId || !userId) return console.warn('⚠️ [joinRoom] Missing roomId or userId');
      if (!mongoose.Types.ObjectId.isValid(userId)) return console.warn('⚠️ [joinRoom] Invalid userId');

      socket.join(roomId);
      console.log(`🛋️ [joinRoom] ${socket.id} joined room ${roomId}`);

      try {
        await userModel.findByIdAndUpdate(userId, { socketId: socket.id });
        socketIdMap.set(userId.toString(), socket.id);
        console.log(`💾 [joinRoom] Updated socketId for user ${userId}`);
      } catch (err) {
        console.error('❌ [joinRoom] Error updating socketId:', err);
      }
    });

    // Send a message to a room
 socket.on('sendMessage', (data) => {
  const { roomId, senderId, chatId, content, messageType, attachments } = data;

  if (!roomId || !content) return console.warn('⚠️ [sendMessage] Missing roomId or content');

  io.to(roomId).emit('messageReceived', {
    senderId,
    chatId,
    roomId,
    content,
    messageType,
    attachments,
  });

  console.log(`📨 [sendMessage] Message sent to room ${roomId}`);
});

    // Disconnect
    socket.on('disconnect', (reason) => {
      console.info(`🔴 [disconnect] ${socket.id} (Reason: ${reason})`);
      for (const [userId, sId] of socketIdMap.entries()) {
        if (sId === socket.id) {
          socketIdMap.delete(userId);
          console.log(`🧹 [disconnect] Removed mapping for user ${userId}`);
          break;
        }
      }
    });

    socket.on('error', (err) => {
      console.error('💥 [Socket Error]:', err);
    });
  });

  io.of('/').adapter.on('error', (err) => {
    console.error('💥 [Adapter Error]:', err);
  });

  console.log('✅ Socket.IO initialized');
};

// ✅ Safely send direct message to a user via socket
const sendMessageToSocketId = (socketId, { eventName, data }) => {
  if (!io) return console.error('❌ [sendMessageToSocketId] Socket.IO not initialized');
  if (!socketId || !eventName) {
    return console.warn('⚠️ [sendMessageToSocketId] Missing parameters', {
      socketId,
      eventName,
      data,
    });
  }

  const sockets = io.sockets.sockets;
  if (!sockets.get(socketId)) {
    console.warn(`⚠️ [sendMessageToSocketId] Socket ${socketId} not connected`);
    return;
  }

  console.log(`📤 [sendMessageToSocketId] Sending '${eventName}' to socket ${socketId}`);
  io.to(socketId).emit(eventName, data);
};

export { initializeSocket, sendMessageToSocketId, socketIdMap };
