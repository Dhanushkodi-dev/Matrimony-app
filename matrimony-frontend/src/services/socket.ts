import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (token?: string): Socket => {
  const authToken = token || localStorage.getItem('token') || undefined;

  if (!socket) {
    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
    socket = io(wsUrl, {
      auth: { token: authToken },
      query: { token: authToken },
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('Connected to WebSocket server:', socket?.id);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });
  } else if (!socket.connected) {
    if (authToken && socket.auth) {
      (socket.auth as any).token = authToken;
    }
    socket.connect();
  }

  return socket;
};

export const getSocket = (): Socket | null => {
  if (!socket) {
    return initializeSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
