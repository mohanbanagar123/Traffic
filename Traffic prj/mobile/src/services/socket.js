import { io } from 'socket.io-client';
import { SOCKET_URL } from './config';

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
