from fastapi import FastAPI
from core.database import Base,engine
from routes import users


Base.metadata.create_all(bind=engine)

app = FastAPI(title="URL-Shortner",version="1.0.0")


@app.get("/")
def get_status():
    return {
        "status":"running"
    }

app.include_router(users.router)