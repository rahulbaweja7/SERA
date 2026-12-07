// The one place that decides which backend the app talks to. Every request
// must use this, so a single conversation can't be split across backends.
//   1. VITE_API_URL, when set at build time
//   2. /api on localhost (proxied to the local backend by Vite or server.js)
//   3. the deployed backend everywhere else
const PRODUCTION_API = 'https://ai-sexdoc-backend.onrender.com';

const isLocalHost = typeof window !== 'undefined'
  && ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')
  || (isLocalHost ? '/api' : PRODUCTION_API);
