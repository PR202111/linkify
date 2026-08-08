from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.database import Base,engine
from sqlalchemy import text
from routes import users,links,analytics,bio,media
from apscheduler.schedulers.background import BackgroundScheduler
from utils.cleanup import delete_expired_links, delete_expired_bio_pages
import os
import os

scheduler = BackgroundScheduler()

scheduler.add_job(
    delete_expired_links,
    trigger="interval",
    hours=24,
)

scheduler.add_job(
    delete_expired_bio_pages,
    trigger="interval",
    hours=24,
)


Base.metadata.create_all(bind=engine)

app = FastAPI(title="URL-Shortner",version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173","https://linkify-1-uk6u.onrender.com/"]
    + [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    _ensure_bio_page_columns()
    if not scheduler.running:
        scheduler.start()


def _ensure_bio_page_columns():
    with engine.connect() as conn:
        conn.execute(
            text(
                "ALTER TABLE biopages ADD COLUMN IF NOT EXISTS "
                "title_padding INTEGER NOT NULL DEFAULT 18"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE biopages ADD COLUMN IF NOT EXISTS "
                "description_padding INTEGER NOT NULL DEFAULT 10"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE biopages ADD COLUMN IF NOT EXISTS "
                "first_link_padding INTEGER NOT NULL DEFAULT 28"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE biopages ADD COLUMN IF NOT EXISTS "
                "top_padding INTEGER NOT NULL DEFAULT 48"
            )
        )
        conn.execute(
            text(
                "ALTER TABLE biopages DROP COLUMN IF EXISTS "
                "title_description_gap"
            )
        )
        conn.commit()


@app.on_event("shutdown")
def shutdown():
    scheduler.shutdown()


@app.get("/")
def get_status():
    return {
        "status":"running"
    }


app.include_router(users.router)
app.include_router(links.router)
app.include_router(links.redirect_router)
app.include_router(analytics.router)
app.include_router(bio.router)
app.include_router(media.router)