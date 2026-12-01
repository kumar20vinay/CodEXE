// Backend base URL, inlined at build time. Set REACT_APP_SERVER_URL in the
// client's hosting settings (e.g. https://codexe-server.onrender.com).
export const SERVER_URL =
  process.env.REACT_APP_SERVER_URL || "http://localhost:5000";
