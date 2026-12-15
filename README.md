# Linkify

A URL shortener, click analytics tracker, and link-in-bio page builder built with FastAPI and React.

## Features

- **URL shortening**: Generate short links with automatic expiration cleanup and downloadable QR codes.
- **Custom aliases**: Premium accounts can specify custom slugs (e.g., `/launch`).
- **Click analytics**: Track 7-day, monthly, and yearly click trends along with device and country breakdowns via GeoLite2.
- **Link-in-bio pages**: Create and customize a public profile page hosted at a short URL, with a live-preview editor for layout, typography, spacing, colors, and backgrounds.
- **Authentication**: JWT-based sessions, email/password registration with OTP verification, password reset flow, and Google OAuth sign-in.

## Tech Stack

### Frontend
- **React 19 & Vite 8**: Single-page application and build tooling
- **Tailwind CSS 4**: Utility-first styling
- **React Router 7**: Client-side routing
- **Recharts**: Click trend and breakdown charts
- **@react-oauth/google**: Google sign-in integration
- **Oxlint**: Linting

### Backend
- **Python 3.13 & FastAPI**: REST API, request validation (Pydantic v2), and Uvicorn ASGI server
- **SQLAlchemy 2.0**: ORM models and database queries
- **APScheduler**: Background job scheduler for expired link and bio page cleanup
- **python-jose & passlib (bcrypt)**: JWT access tokens and password hashing
- **google-auth**: Server-side Google ID token verification
- **smtplib**: Outbound SMTP email delivery for OTP verification (with console print fallback)
- **geoip2 / GeoLite2**: IP-to-country lookup for click analytics
- **qrcode & Pillow**: QR code image generation

### Database, Cache & Infrastructure
- **PostgreSQL 16 (`psycopg` 3)**: Primary relational database
- **Redis 7**: OTP storage with automatic fallback to in-memory storage when unset/unavailable
- **Docker & Docker Compose**: Multi-container setup using Nginx (`nginx:1.27-alpine`) for serving the frontend and proxying `/api`
- **Render**: Cloud deployment configuration for managed PostgreSQL, backend web service, and frontend static site

## Getting Started

### Prerequisites

- Python 3.13+
- Node.js 22+
- PostgreSQL (or Docker)

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # update with your local values
uvicorn main:app --reload --port 8000
```

Key environment variables in `backend/.env`:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (e.g., `postgresql+psycopg://user:pass@localhost:5432/url_shortner`) |
| `BASE_URL` | Public base URL where short links resolve (e.g., `http://localhost:8000`) |
| `SECRET_KEY` | JWT signing secret |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `MAIL_ENABLED`, `SMTP_*` | SMTP configuration for verification emails (`false` disables sending) |
| `REDIS_URL` | Optional Redis connection string; falls back to in-memory OTP storage when unset |

Database tables are created automatically on startup (`Base.metadata.create_all`).

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env`:

```env
VITE_API_URL=
VITE_BASE_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

- `VITE_API_URL`: Leave empty in development; Vite proxies `/api` requests to `http://localhost:8000`.
- `VITE_BASE_URL`: Should match the backend `BASE_URL` so generated short links and QR codes point to the right host.

The frontend runs at `http://localhost:5173`.

### Docker Compose

Run the full stack (frontend, backend, PostgreSQL, and Redis):

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- PostgreSQL & Redis: internal network only

To stop the services:

```bash
docker compose down      # stop containers, preserve database volume
docker compose down -v   # stop containers and remove database volume
```

## Deploying on Render

The project can be deployed using three Render services:

| Service | Configuration |
|---|---|
| PostgreSQL | Managed Postgres instance; use its Internal Database URL for `DATABASE_URL` |
| Backend (Web Service) | Root dir: `backend`, Build: `pip install -r requirements.txt`, Start: `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Frontend (Static Site) | Root dir: `frontend`, Build: `npm ci && npm run build`, Publish dir: `dist` |

### Backend Environment Variables

```env
DATABASE_URL=postgresql+psycopg://...
BASE_URL=https://<backend>.onrender.com
CORS_ORIGINS=https://<frontend>.onrender.com
SECRET_KEY=...
GOOGLE_CLIENT_ID=...
MAIL_ENABLED=true
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...
MAIL_FROM=...
```

Note: Render provides a `postgres://` URL by default; prepend `postgresql+psycopg://` (the backend also normalizes this if needed).

### Frontend Environment Variables (Build-Time)

```env
VITE_API_URL=https://<backend>.onrender.com
VITE_BASE_URL=https://<backend>.onrender.com
VITE_GOOGLE_CLIENT_ID=...
```

- `VITE_*` variables are embedded at build time. After updating them, trigger **Manual Deploy -> Clear build cache & deploy**.
- Add a rewrite rule `/*` -> `/index.html` (status `200`) on the static site so client-side routes like `/dashboard` resolve properly.
- Add the frontend domain to Google Cloud Console under Authorized JavaScript origins for Google OAuth.

## Project Structure

```text
.
├── backend/               # FastAPI service
│   ├── core/              # Database, security, mail, OTP store
│   ├── routes/            # API route handlers (users, links, analytics, bio, media)
│   ├── services/          # Bio page rendering
│   ├── models/            # SQLAlchemy ORM models
│   ├── schemas/           # Pydantic schemas
│   ├── utils/             # Analytics helpers and cleanup scheduler
│   └── geoip/             # GeoLite2 country database
├── frontend/              # React SPA
│   ├── src/api/           # API client modules
│   ├── src/components/    # UI components, modals, analytics charts
│   ├── src/pages/         # Route pages (Landing, Dashboard, Bio, Account, etc.)
│   └── nginx.conf         # Nginx config for Docker SPA serving and /api proxy
├── docker-compose.yml     # Multi-service container setup
└── README.md
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/user/create` | Register a new account |
| `POST` | `/api/user/login` | Authenticate and receive a Bearer JWT |
| `POST` | `/api/user/google` | Authenticate with Google OAuth |
| `POST` | `/api/user/send-otp`, `/api/user/verify-otp` | Send and verify email OTPs |
| `GET` | `/api/user/me` | Fetch the current user profile |
| `POST` | `/api/links/` | Create a short link |
| `POST` | `/api/links/custom` | Create a custom-alias short link (premium) |
| `GET` | `/api/links/` | List links for the current user |
| `PATCH`, `DELETE` | `/api/links/{short_code}` | Update or delete a link |
| `GET` | `/api/links/{short_code}/qr` | Download a QR code for a short link |
| `GET` | `/api/analytics/{short_code}/week`, `/month`, `/year` | Click trend data |
| `GET` | `/api/analytics/{short_code}/stats`, `/summary` | Device and country breakdown |
| `GET`, `POST`, `PUT`, `DELETE` | `/bio-pages/...` | Manage link-in-bio pages and links |
| `GET` | `/{short_code}` | Public redirect for short links and bio pages |

Interactive OpenAPI documentation is available at `http://localhost:8000/docs` when the backend is running.

## Linting

```bash
cd frontend && npm run lint
```
