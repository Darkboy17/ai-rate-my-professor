# Frontend

This directory contains the Next.js dashboard for AI Rate My Professor. The root
project README has the full system setup, backend environment variables, API
contracts, Docker notes, and deployment guidance.

## Local Development

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

The dashboard expects the FastAPI backend to be available and requires a signed
in user before showing the chat workspace.

## Environment

Create `frontend/.env.local` for local development:

```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
NEXT_PUBLIC_APP_TIME_ZONE=Asia/Kolkata
```

`NEXT_PUBLIC_API_BASE_URL` points the browser client at the backend. Restart the
dev server after changing it.

## Useful Commands

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Key Files

- `src/lib/config.js` defines the backend base URL, timezone, and API route map.
- `src/lib/api/auth.js` wraps registration, login, refresh, current-user, and
  logout requests.
- `src/lib/api/backend.js` wraps chat streaming, scraping, and token-status
  requests.
- `src/lib/api/streaming.js` parses server-sent chat events.
- `src/app/auth/page.js` renders the login/register flow.
- `src/app/components/Chatbot.js` wires the protected dashboard together.
