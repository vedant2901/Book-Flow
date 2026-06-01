import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Establish connection to backend
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      autoConnect: true,
      transports: ['websocket'],
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('[Socket] Connected to backend websocket server');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('[Socket] Disconnected from websocket server');
    });

    // Clean up connection on unmount
    return () => {
      newSocket.disconnect();
    };
  }, []);

  const joinQueueRoom = (queueId) => {
    if (socket && connected) {
      socket.emit('join_queue_room', queueId);
    }
  };

  const leaveQueueRoom = (queueId) => {
    if (socket && connected) {
      socket.emit('leave_queue_room', queueId);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, connected, joinQueueRoom, leaveQueueRoom }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
