<div align="center">

# 🔗 Linkify

**Short links, deep analytics, and link-in-bio pages — all in one beautiful dashboard.**

</div>

Linkify turns long URLs into clean, trackable short links and lets you build pixel-perfect link-in-bio pages with a live preview. Share anywhere, measure everything, and grow with confidence — no setup, no learning curve.

## ✨ Features

| | |
|---|---|
| ⚡ **Instant shortening** | Paste any link and get a clean short URL in milliseconds. |
| 📊 **Deep analytics** | 7-day, monthly, and yearly click trends; device and country breakdowns. |
| 📱 **QR codes** | A downloadable QR code for every link — great for events and packaging. |
| ✨ **Custom aliases** | Premium users pick memorable slugs like `/launch` instead of random codes. |
| 🌿 **Link-in-bio pages** | A personalized page at your short URL with photo, bio, and every link that matters. |
| 🎛️ **Pixel-perfect editor** | Live-preview editor with sliders for photo, typography, spacing, colors, backgrounds, and layout. |
| 🔒 **Secure by default** | JWT auth, account-protected dashboard, OTP email verification, Google sign-in. |
| 🎫 **Free & Premium tiers** | Premium is currently free to claim from the dashboard. |

## 🏗️ Tech Stack

| Layer | Tech |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, React Router 7, Recharts, @react-oauth/google |
| **Backend** | Python 3.13 · FastAPI · SQLAlchemy · APScheduler · JWT · geoip2 · Pillow · qrcode |
| **Database** | PostgreSQL (psycopg3) |
| **Cache** | Redis (optional — OTPs fall back to in-memory) |
| **Infra** | Docker Compose · Render |

---

## 🚀 Getting Started

### 1. Prerequisites

- Python 3.13+
- Node.js 22+
- PostgreSQL (or Docker)

### 2. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # then fill in values
uvicorn main:app --reload --port 8000
```

Key env vars in `backend/.env`:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | e.g. `postgresql+psycopg://user:pass@localhost:5432/urlshortener` |
| `BASE_URL` | Public base URL where short links resolve (e.g. `http://localhost:8000`) |
| `SECRET_KEY` | JWT signing secret — **change this** |
| `GOOGLE_CLIENT_ID` | OAuth client id for Google sign-in |
| `MAIL_ENABLED` / `SMTP_*` | SMTP credentials for verification emails (disable to print to console) |
| `REDIS_URL` | Optional; unset falls back to in-memory OTP store |

> The app auto-creates tables on startup (`Base.metadata.create_all`).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env`:

```
VITE_API_URL=
VITE_BASE_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

- `VITE_API_URL` — leave **empty** in dev; the Vite dev server proxies `/api` to the backend on port 8000.
- `VITE_BASE_URL` — must match the backend's `BASE_URL` (this is what short links / QR codes point to).

Open [http://localhost:5173](http://localhost:5173).

### 4. Docker (full stack)

The whole app runs with one command:

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| **Frontend** | http://localhost:5173 |
| **Backend** | http://localhost:8000 |
| Postgres / Redis | internal only |

```bash
docker compose down      # stop (keeps data)
docker compose down -v   # stop + wipe database
```

---

## ☁️ Deploying on Render

The app splits cleanly across Render resources:

| Resource | Config |
|---|---|
| **PostgreSQL** | Create a managed Postgres, use its Internal URL for `DATABASE_URL` |
| **Backend (Web Service)** | Build: `pip install -r requirements.txt` · Start: `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Frontend (Static Site)** | Root dir `frontend` · Build: `npm ci && npm run build` · Publish dir `dist` |

### Backend env vars

```
DATABASE_URL=postgresql+psycopg://...   # prepend +psycopg to Render's URL
BASE_URL=https://<backend>.onrender.com
CORS_ORIGINS=https://<frontend>.onrender.com
SECRET_KEY=...  GOOGLE_CLIENT_ID=...  MAIL_ENABLED=true  SMTP_*
```

> Render's Postgres URL is bare `postgres://...`; set `DATABASE_URL` with the `+psycopg` driver (or the backend normalizes it automatically).

### Frontend env vars (build-time)

```
VITE_API_URL=https://<backend>.onrender.com
VITE_BASE_URL=https://<backend>.onrender.com
VITE_GOOGLE_CLIENT_ID=...
```

- `VITE_*` values are baked into the bundle at build time — after changing them, use **Manual Deploy → Clear build cache & deploy**.
- Add a catch-all rewrite `/*` → `/index.html` (200) on the static site so deep links like `/dashboard` work.
- Add your frontend origin to Google Cloud → Authorized JavaScript origins for sign-in.

### Deploying from scratch (for the future)

Check out the [full-stack FastAPI template](https://github.com/render-examples/full-stack-fastapi-template) for a one-click blueprint reference.

---

## 📁 Project Structure

```
.
├── backend/               # FastAPI service
│   ├── core/              # DB, security, mail, OTP store
│   ├── routes/            # users, links, analytics, bio, media
│   ├── services/          # bio page rendering engine
│   ├── models/  schemas/  # SQLAlchemy models + Pydantic schemas
│   ├── utils/             # analytics, cleanup scheduler
│   └── geoip/             # GeoLite2 country database
├── frontend/              # React SPA
│   ├── src/api/           # typed API client
│   ├── src/components/    # navbar, modals, analytics panels…
│   ├── src/pages/         # Landing, Dashboard, Bio, Account…
│   └── nginx.conf         # SPA serving + /api proxy (Docker)
├── docker-compose.yml     # backend + frontend + postgres + redis
└── README.md
```

---

## 🛣️ API Overview

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/user/create` | Create account (email + password or verification flow) |
| `POST` | `/api/user/login` | Login, returns a Bearer JWT |
| `POST` | `/api/user/google` | Google sign-in |
| `POST` | `/api/user/send-otp` · `/verify-otp` | Email verification |
| `GET` | `/api/user/me` | Current user profile |
| `POST` | `/api/links/` | Create a short link |
| `POST` | `/api/links/custom` | Create a custom alias (premium) |
| `GET` | `/api/links/` | List my links |
| `DELETE` / `PATCH` | `/api/links/{code}` | Delete / update a link |
| `GET` | `/api/links/{code}/qr` | QR code image |
| `GET` | `/api/analytics/{code}/week` · `/month` · `/year` | Trend data |
| `GET` | `/api/analytics/{code}/stats` · `/summary` | Device / country breakdown |
| `CRUD` | `/bio-pages` | Link-in-bio pages + their links |
| `GET` | `/{short_code}` | Public redirect (short links + bio pages) |

Interactive docs at `http://localhost:8000/docs` once the backend is running.

---

## 🧪 Running the tests

```bash
cd frontend && npm run lint        # oxlint
cd backend                         # (add your test runner here)
```

---

<div align="center">
Built with ❤️ · Powered by <b>Linkify</b>
</div>