import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/auth';

let socket = null;

export function useSocket() {
  const { accessToken } = useAuthStore();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!accessToken) return;

    socket = io('/', {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket error:', error.message);
    });

    return () => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    };
  }, [accessToken]);

  const subscribe = useCallback((event, callback) => {
    if (socket) {
      socket.on(event, callback);
    }
  }, []);

  const unsubscribe = useCallback((event, callback) => {
    if (socket) {
      socket.off(event, callback);
    }
  }, []);

  const subscribeToInstance = useCallback((instanceId) => {
    if (socket) {
      socket.emit('subscribe:instance', instanceId);
    }
  }, []);

  const unsubscribeFromInstance = useCallback((instanceId) => {
    if (socket) {
      socket.emit('unsubscribe:instance', instanceId);
    }
  }, []);

  return {
    socket: socketRef.current,
    subscribe,
    unsubscribe,
    subscribeToInstance,
    unsubscribeFromInstance,
  };
}

export function getSocket() {
  return socket;
}
