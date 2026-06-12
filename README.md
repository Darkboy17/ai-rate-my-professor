# AI Rate My Professor

AI Rate My Professor is a full-stack professor review assistant that combines a
Next.js dashboard with a FastAPI retrieval-augmented generation (RAG) backend.
Students can sign in, chat with an AI assistant about indexed professor reviews,
scrape new RateMyProfessors profile data, and use the responses to compare
teaching style, subject fit, difficulty, and student sentiment.

[Live demo](https://ai-rate-my-professor-ten-psi.vercel.app)

## Table of Contents

- [What This App Does](#what-this-app-does)
- [Architecture](#architecture)
- [Repository Layout](#repository-layout)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Running With Docker](#running-with-docker)
- [API Reference](#api-reference)
- [Data And Indexing](#data-and-indexing)
- [Authentication](#authentication)
- [Frontend Notes](#frontend-notes)
- [Backend Notes](#backend-notes)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Project Hygiene](#project-hygiene)

## What This App Does

- Provides a protected professor review workspace with login, registration,
  session refresh, and logout flows.
- Streams AI chat responses from the backend using server-sent events.
- Retrieves relevant professor reviews from Pinecone and local fallback data.
- Uses Groq chat models through LangChain to generate grounded Markdown
  recommendations.
- Scrapes RateMyProfessors profile pages and stores new professor review entries
  in `backend/app/data/reviews.json`.
- Indexes new reviews into the Pinecone namespace used by the chatbot.
- Tracks daily token usage through a local JSON state file.
- Includes a responsive Next.js interface with dark mode, starter prompts,
  profile status, scrape status, and an in-app guided tour.

## Architecture

```text
Browser
  |
  | Next.js app on port 3000
  | - Auth pages and dashboard
  | - Chat UI and SSE reader
  | - Scrape form and status panels
  v
FastAPI backend on port 8000
  |
  | Routes
  | - /auth/*
  | - /chat/
  | - /scrape/
  | - /token-status/
  v
Services
  |
  | AuthService -> MongoDB users collection
  | ChatService -> RAGChatbot -> Groq + Pinecone
  | ScrapeService -> RateMyProfessors parser + review repository + Pinecone
  | TokenService -> token usage JSON state
  v
Storage and external providers
  |
  | MongoDB Atlas or compatible MongoDB
  | Pinecone serverless index
  | Groq API
  | Hugging Face embedding model cache
  | Local JSON review and usage files
```

## Repository Layout

```text
.
|-- README.md
|-- backend
|   |-- Dockerfile
|   |-- app
|   |   |-- api/routes          # FastAPI route modules
|   |   |-- core                # Settings, logging, dependencies, service wiring
|   |   |-- data                # Local review data and upsert hash state
|   |   |-- database            # Pinecone and MongoDB clients
|   |   |-- repositories        # JSON and MongoDB data access
|   |   |-- schemas             # Pydantic request/response models
|   |   |-- services            # Auth, chat, scraping, RAG, token tracking
|   |   `-- utils               # JWT, password, SSE, scraper helpers
|   |-- deploy-backend.ps1
|   `-- requirements.txt
`-- frontend
    |-- Dockerfile
    |-- README.md
    |-- package.json
    |-- public
    `-- src
        |-- app                 # Next.js App Router pages, hooks, components
        `-- lib                 # API clients, auth session helpers, config
```

## Tech Stack

### Frontend

- Next.js App Router
- React
- Tailwind CSS
- React Icons
- React Hot Toast
- React Markdown
- Shepherd.js

### Backend

- Python 3.10+
- FastAPI
- Uvicorn
- Pydantic
- LangChain
- Groq
- Pinecone
- Hugging Face sentence-transformer embeddings
- MongoDB / PyMongo
- Beautiful Soup and Requests

## Prerequisites

- Node.js 22 or a version compatible with the frontend Docker image.
- npm.
- Python 3.10 or newer.
- A Groq API key.
- A Pinecone API key with permission to create or use the configured index.
- A MongoDB connection string if you want authentication to persist across
  backend restarts.
- Enough local disk space for Hugging Face embedding model downloads.

## Environment Variables

The backend calls `load_dotenv()`, so place backend secrets in a `.env` file
inside `backend/` when running locally. The frontend uses public Next.js
environment variables and can read them from `frontend/.env.local`.

### Backend `.env`

```bash
GROQ_API_KEY=your_groq_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_ENVIRONMENT=your_pinecone_environment_if_required

MONGODB_URI=mongodb+srv://user:password@cluster.example.mongodb.net
MONGODB_DATABASE=ai_rate_my_prof
MONGODB_USERS_COLLECTION=users

JWT_SECRET_KEY=replace_with_a_long_random_secret
JWT_ACCESS_TOKEN_MINUTES=15
JWT_REFRESH_TOKEN_DAYS=30

CORS_ORIGINS=http://localhost:3000,https://your-frontend-domain.example
DATA_DIR=app/data
REVIEWS_FILE=app/data/reviews.json
TOKEN_USAGE_FILE=token_usage.json
MODEL_CACHE_DIR=.cache/huggingface
```

Required for a fully working backend:

- `GROQ_API_KEY`
- `PINECONE_API_KEY`
- `JWT_SECRET_KEY`
- `MONGODB_URI` for persistent registration/login storage

The app can start with missing external services, but related features will
degrade. For example, missing Pinecone or Groq credentials prevent the RAG
chatbot from initializing successfully.

### Frontend `.env.local`

```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
NEXT_PUBLIC_APP_TIME_ZONE=Asia/Kolkata
```

`NEXT_PUBLIC_API_BASE_URL` must point to the FastAPI service that exposes the
auth, chat, scrape, and token status endpoints.

## Local Development

Run the backend and frontend in separate terminals.

### 1. Clone The Repository

```bash
git clone https://github.com/Darkboy17/ai-rate-my-professor.git
cd ai-rate-my-professor
```

### 2. Start The Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

On macOS or Linux, activate the virtual environment with:

```bash
source .venv/bin/activate
```

The backend welcome route is available at:

```text
http://127.0.0.1:8000/
```

Interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

### 3. Start The Frontend

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

The dashboard requires a signed-in user. Create an account through `/auth` after
the backend is running and MongoDB is configured.

## Running With Docker

### Backend Image

```bash
cd backend
docker build -t ai-rate-my-prof-backend .
docker run --rm -p 8000:8000 --env-file .env ai-rate-my-prof-backend
```

The backend image:

- Uses Python 3.10 slim.
- Installs `tini` for process handling.
- Stores model cache files under `/app/.cache/huggingface`.
- Stores token usage state at `/app/state/token_usage.json`.
- Exposes port `8000`.
- Runs Uvicorn against `app.main:app`.

For persistent review data, token usage, or model cache data, mount volumes for
the relevant paths.

### Frontend Image

```bash
cd frontend
docker build `
  --build-arg NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 `
  --build-arg NEXT_PUBLIC_APP_TIME_ZONE=Asia/Kolkata `
  -t ai-rate-my-prof-frontend .

docker run --rm -p 3000:3000 ai-rate-my-prof-frontend
```

The frontend image:

- Uses Node 22 Alpine.
- Runs `npm ci` in the dependency stage.
- Builds a Next.js standalone output.
- Exposes port `3000`.

## API Reference

The backend mounts routes directly on the FastAPI app.

### `GET /`

Health and welcome route.

Response:

```json
{
  "message": "Welcome to the RAG Chatbot API!"
}
```

### `POST /auth/register`

Creates a user account and returns access and refresh tokens.

Request:

```json
{
  "name": "Jane Student",
  "email": "jane@example.edu",
  "password": "at-least-8-chars"
}
```

Response:

```json
{
  "user": {
    "id": "user-id",
    "name": "Jane Student",
    "email": "jane@example.edu",
    "created_at": "2026-06-12T00:00:00Z"
  },
  "tokens": {
    "access_token": "jwt",
    "refresh_token": "jwt",
    "token_type": "bearer",
    "expires_in": 900
  }
}
```

### `POST /auth/login`

Authenticates an existing user.

Request:

```json
{
  "email": "jane@example.edu",
  "password": "at-least-8-chars"
}
```

Response shape matches `/auth/register`.

### `POST /auth/refresh`

Issues a fresh access/refresh token pair.

Request:

```json
{
  "refresh_token": "refresh-jwt"
}
```

Response shape matches `/auth/register`.

### `POST /auth/logout`

Revokes or invalidates a refresh-token session.

Request:

```json
{
  "refresh_token": "refresh-jwt"
}
```

### `GET /auth/me`

Returns the current authenticated user.

Header:

```text
Authorization: Bearer <access-token>
```

### `POST /chat/`

Streams a grounded assistant response as `text/event-stream`.

Request:

```json
{
  "query": "Who is best for computer science?",
  "history": [
    {
      "sender": "user",
      "text": "I prefer clear graders."
    },
    {
      "sender": "bot",
      "text": "I can compare professors by clarity and grading sentiment."
    }
  ]
}
```

The frontend handles SSE messages with `data:` payloads containing either
`token` or `response` fields.

### `POST /scrape/`

Scrapes a RateMyProfessors professor URL, stores it locally, indexes it in
Pinecone, and refreshes the chatbot index.

Request:

```json
{
  "url": "https://www.ratemyprofessors.com/professor/123456"
}
```

Response:

```json
{
  "ratingsData": {
    "professor": "Professor Name",
    "subject": "Subject",
    "stars": "4.5",
    "review": "Student review summary"
  },
  "message": "Data scraped successfully",
  "code": 100
}
```

Duplicate entries return code `300` and do not upsert a second copy.

### `GET /token-status/`

Returns daily token status from the token tracker.

The service reports the current daily limit, usage, and remaining allowance when
the token tracker is initialized.

## Data And Indexing

The backend stores local review data in:

```text
backend/app/data/reviews.json
```

The RAG service expects that file to contain a top-level `reviews` array:

```json
{
  "reviews": [
    {
      "professor": "Professor Name",
      "subject": "Computer Science",
      "stars": "4.8",
      "review": "Helpful, clear, and responsive."
    }
  ]
}
```

The chatbot turns each review into a LangChain document with professor, subject,
stars, review, and text metadata. It indexes documents into Pinecone with MD5
hash IDs and stores already-upserted hashes in:

```text
backend/app/data/upserted_hashes.json
```

The default Pinecone index name is:

```text
professor-reviews-index
```

The default namespace is:

```text
professor_reviews
```

If the namespace has fewer vectors than the local review count, the service
clears its hash memory and rebuilds the LangChain vector entries from local
reviews.

## Authentication

Authentication is implemented by the FastAPI backend and consumed by the
frontend.

- Registration requires name, email, and a password with at least 8 characters.
- Emails are normalized to lowercase.
- Login returns a user object and bearer tokens.
- The frontend stores the session through `frontend/src/lib/auth/session.js`.
- `/auth/me` requires an access token in the `Authorization` header.
- Refresh and logout use the refresh token.
- MongoDB stores user records through the configured users collection.

Set `JWT_SECRET_KEY` to a long random value before running any shared or
production environment.

## Frontend Notes

Important frontend files:

- `frontend/src/lib/config.js` defines API routes and public runtime defaults.
- `frontend/src/lib/api/auth.js` contains auth API calls.
- `frontend/src/lib/api/backend.js` contains chat, scrape, and token-status API
  calls.
- `frontend/src/lib/api/streaming.js` parses SSE chat responses.
- `frontend/src/app/components/Chatbot.js` protects the dashboard and wires
  auth, chat, scraping, dark mode, and the tour guide.
- `frontend/src/app/auth/page.js` renders the login/register experience.

Useful commands:

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Backend Notes

Important backend files:

- `backend/app/main.py` exposes the FastAPI `app`.
- `backend/app/factory.py` creates the app, loads settings, configures CORS, and
  registers routes.
- `backend/app/core/config.py` defines all backend settings.
- `backend/app/core/services.py` wires Pinecone, MongoDB, repositories, and
  services into `app.state`.
- `backend/app/services/rag_chatbot.py` handles embeddings, Pinecone retrieval,
  prompt construction, Groq streaming, local fallback retrieval, and local review
  upserts.
- `backend/app/services/scrape_service.py` handles scrape, duplicate detection,
  local persistence, Pinecone indexing, and index refresh.

Useful commands:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
python -m pip install -r requirements.txt
```

## Deployment

### Frontend

The live demo is deployed on Vercel. Configure the frontend environment with:

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.example
NEXT_PUBLIC_APP_TIME_ZONE=Asia/Kolkata
```

Because `NEXT_PUBLIC_*` variables are embedded into the client build, rebuild and
redeploy the frontend whenever the backend URL changes.

### Backend

The backend includes `backend/deploy-backend.ps1`, a PowerShell deployment helper
that can:

- Build a Docker image.
- Push the image to a registry.
- Upload a local env file to a Linux VM.
- Run the container remotely over SSH.
- Configure nginx.
- Request or renew TLS certificates with Certbot.
- Optionally validate DNS before certificate issuance.

Example shape:

```powershell
cd backend
.\deploy-backend.ps1 `
  -ImageRepository your-dockerhub-user/ai-rate-my-prof-backend `
  -Tag latest `
  -Platform linux/amd64 `
  -SshHost 203.0.113.10 `
  -SshUser ubuntu `
  -Domain api.example.com `
  -ContainerName ai-rate-my-prof-backend `
  -HostPort 8000 `
  -ContainerPort 8000 `
  -LocalEnvFile .env `
  -RequiredEnvKeys GROQ_API_KEY,PINECONE_API_KEY,JWT_SECRET_KEY,MONGODB_URI
```

Confirm the deployment parameters match your VM, registry, ports, and domain
before running the script.

## Troubleshooting

### Backend starts but chat does not work

Check that `GROQ_API_KEY`, `PINECONE_API_KEY`, `DATA_DIR`, and `REVIEWS_FILE` are
set correctly. The RAG chatbot requires both Groq and Pinecone credentials and a
readable local review data file.

### Registration or login fails

Check `MONGODB_URI`, `MONGODB_DATABASE`, `MONGODB_USERS_COLLECTION`, and
`JWT_SECRET_KEY`. The backend can create an auth service without MongoDB, but
persistent account operations require a working MongoDB connection.

### Browser reports CORS errors

Add the frontend origin to `CORS_ORIGINS`. For local development, include:

```text
http://localhost:3000
```

Separate multiple origins with commas.

### Frontend calls the wrong backend

Set `NEXT_PUBLIC_API_BASE_URL` in `frontend/.env.local`, then restart the Next.js
development server. For production, rebuild the frontend after changing the
variable.

### Pinecone contains stale or missing vectors

Review `backend/app/data/reviews.json` and
`backend/app/data/upserted_hashes.json`. If the hash state does not match the
Pinecone namespace, the RAG service can rebuild from local reviews when it
detects fewer vectors than local review records.

### First backend request is slow

The embedding model may download into the Hugging Face cache on first startup.
Set `MODEL_CACHE_DIR` to a persistent path to avoid repeated downloads.

## Project Hygiene

- Do not commit `.env` files, API keys, JWT secrets, token usage files, or model
  cache directories.
- Keep `reviews.json` structured as a top-level `reviews` array.
- Rebuild the frontend after changing public `NEXT_PUBLIC_*` variables.
- Use the FastAPI docs at `/docs` to verify request bodies while developing.
- Verify scraped professor data before relying on it for course decisions.
