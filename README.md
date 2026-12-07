# SERA — frontend

The React app for **SERA** (Sexual Education & Relationship Assistant), an AI
sexual-health chatbot. Live at
[ai-sex-doc-front-end.vercel.app](https://ai-sex-doc-front-end.vercel.app) —
talks to the [RAG/agent backend](https://github.com/rahulbaweja7/Ai-SexDoc-BackEnd),
which is where the actual retrieval, routing, and safety-guardrail engineering
lives.

## Features

- **Chat** — streaming responses from the backend's agent, rendered as
  markdown; voice input via the Web Speech API and spoken responses via
  text-to-speech with selectable voices
- **Google sign-in** (`@react-oauth/google`) — chat works logged-out too;
  signing in unlocks saved history
- **Session history** — past conversations, backed by the API when signed in
- **Feedback** — thumbs up/down on individual responses, wired to the
  backend's `/feedback` endpoint
- **Onboarding, Settings, About, Admin** pages
- **Graceful auth handling** — an expired login (401) degrades cleanly instead
  of breaking the chat

## Stack

- React 18 + Vite
- React Router
- Tailwind CSS
- Express (production static serving + `/api` proxy — see `server.js`)
- `http-proxy-middleware` for local API proxying

## Running locally

Requires the [backend](https://github.com/rahulbaweja7/Ai-SexDoc-BackEnd)
running (locally or pointed at the deployed instance).

```bash
git clone https://github.com/rahulbaweja7/AI-SexDoc-FrontEnd.git
cd AI-SexDoc-FrontEnd
npm install
npm run dev
```

In local dev, API calls are proxied to `http://localhost:3001` (the backend's
default port). Outside `localhost`, the app talks directly to the deployed
backend at `https://ai-sexdoc-backend.onrender.com`. Set `VITE_API_URL` at build
time to point every request at a different backend (for example, in Vercel's
Preview environment). The rule lives in `src/utils/apiBase.js`.

### Voice configuration

Talk-mode audio is requested from the backend's `/tts` endpoint, with browser
speech synthesis as a fallback if that request fails. The backend selects the
voice and calls ElevenLabs using its server-only `ELEVENLABS_API_KEY` environment
variable. No ElevenLabs API key is needed in the frontend.

Do not set `VITE_ELEVENLABS_API_KEY`: frontend `VITE_*` variables are public build
inputs. If a real key was previously used there, remove that variable from the
frontend deployment settings, rotate the exposed key in ElevenLabs, update the
backend secret, and redeploy both services. Removing it from new builds does not
invalidate copies in previously downloaded JavaScript.

## Production

```bash
npm run build
npm start   # serves the built app via the bundled Express server
```

Deployed on Vercel, auto-deploying from `main`.

## Structure

```
src/
├── pages/       Home, Chat, Login, Register, Onboarding, History, Settings, About, Admin
├── components/  NavBar, ProtectedRoute
├── context/     AuthContext — token storage, session sync
└── utils/
```

## License

ISC
