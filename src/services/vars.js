// React/Vite equivalent of omini_agent/src/services/vars.js. Vite exposes
// build-time env vars via import.meta.env (prefixed VITE_) instead of
// Vue CLI's process.env.VUE_APP_*.
const VARS = {
  API_URL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  SOCKET_URL: import.meta.env.VITE_SOCKET_URL || "http://localhost:3000",
  // Optional: only when the socket server is not on the default /socket.io path
  SOCKET_PATH: import.meta.env.VITE_SOCKET_PATH || "",
};

export default VARS;