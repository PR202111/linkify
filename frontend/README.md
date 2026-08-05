# Frontend

React + Vite frontend for the URL Shortener.

## Setup

```bash
cd frontend
npm install
```

Create a `.env` file (or use the existing one):

```
VITE_API_URL=http://localhost:8000
VITE_BASE_URL=http://localhost:8000
```

`VITE_BASE_URL` should match the `BASE_URL` in your backend `.env`.

## Run

Make sure the backend is running on port 8000, then:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Features

- Login / Signup
- Dashboard with total visit count and link stats
- Create, copy, and delete shortened links
- Custom aliases (premium users)
- QR code generation and download
- Analytics per link: 7-day, monthly, and yearly bar charts
- Device and country breakdown pie charts (premium)
