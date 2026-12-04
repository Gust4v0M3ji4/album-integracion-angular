declare global {
  interface Window { __ALBUM_API_URL__?: string; }
}

export const API_URL = window.__ALBUM_API_URL__ ?? 'http://localhost:3101/api';
