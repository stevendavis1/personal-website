from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.routes import admin, feedback, health

app = FastAPI(title="Personal Website API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://stevendavis.click",
        "https://www.stevendavis.click",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(feedback.router)
app.include_router(admin.router)
