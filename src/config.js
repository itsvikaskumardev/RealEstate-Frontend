// Set VITE_API_URL when frontend and backend are deployed separately.
// Falls back to localhost in development or same-origin ("") when proxied.
const envApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

export const API_URL =
  envApiUrl || (import.meta.env.PROD ? "" : "http://localhost:5291");

export default API_URL;
