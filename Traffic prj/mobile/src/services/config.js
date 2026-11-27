// ============================================================
// Laptop IP on current hotspot: 10.97.119.76
// ============================================================
const storedHost = typeof window !== 'undefined' ? localStorage.getItem('asfra_backend_host') : null;
export const BACKEND_HOST = storedHost || '10.97.119.76';

export const BACKEND_PORT = 5000;
export const API_BASE = `http://${BACKEND_HOST}:${BACKEND_PORT}/api`;
export const SOCKET_URL = `http://${BACKEND_HOST}:${BACKEND_PORT}`;

export const updateBackendHost = (newHost) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('asfra_backend_host', newHost);
    window.location.reload();
  }
};

