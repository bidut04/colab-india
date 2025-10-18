import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useUser } from './UserContext';

const SocketContext = createContext();
export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { user } = useUser();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!user?._id) {
      console.warn('⚠️ No user._id found, skipping socket connection');
      return;
    }

    const socketInstance = io(import.meta.env.VITE_API_URL, {
      path: '/socket.io',
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    setSocket(socketInstance);

    socketInstance.on('connect', () => {
      console.log(`🟢 Connected: ${socketInstance.id}`);
      setIsConnected(true);

      socketInstance.emit(
        'join',
        {
          userId: user._id,
          userType: user.userType || 'user',
          userName: user.name || 'Unknown',
        },
        (res) => {
          if (res.success) {
            console.log('✅ Joined socket server:', res);
          } else {
            console.error('❌ Join failed:', res.error);
          }
        }
      );
    });

    socketInstance.on('disconnect', () => {
      console.log('🔴 Disconnected');
      setIsConnected(false);
    });

    return () => {
      socketInstance.disconnect();
      setSocket(null);
      setIsConnected(false);
    };
  }, [user]);

  const sendMessage = (eventName, message, ackCallback) => {
    if (socket && isConnected) {
      socket.emit(eventName, message, ackCallback);
    } else {
      console.error('❌ Socket not connected');
    }
  };

  const receiveMessage = (eventName, callback) => {
    if (socket && isConnected) {
      socket.off(eventName);
      socket.on(eventName, callback);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, sendMessage, receiveMessage }}>
      {children}
    </SocketContext.Provider>
  );
};
