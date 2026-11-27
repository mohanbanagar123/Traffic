import { io } from 'socket.io-client';

// Dynamically construct WebSocket URL matching the current host IP / domain on port 5000
const hostname = window.location.hostname || 'localhost';
const SOCKET_URL = `http://${hostname}:5000`;

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 20
});

export const subscribeToTelemetry = (callback) => {
  socket.on('telemetry_update', callback);
  return () => {
    socket.off('telemetry_update', callback);
  };
};
