"""SolarWise FastAPI entry point."""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routers import assessments, consumption, financial, health, locations, recommendations, rooftop

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.2.0",
    description="Independent rooftop solar planning and savings estimation platform for Indian households and small businesses.",
)

allowed_origins = [
    settings.frontend_origin,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
for env_key in ("VERCEL_URL", "VERCEL_BRANCH_URL", "VERCEL_PROJECT_PRODUCTION_URL"):
    host = os.environ.get(env_key)
    if host:
        allowed_origins.append(f"https://{host}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(assessments.router, prefix="/api")
app.include_router(locations.router, prefix="/api")
app.include_router(rooftop.router, prefix="/api")
app.include_router(consumption.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")
app.include_router(financial.router, prefix="/api")


@app.get("/")
def root() -> dict[str, str]:
    """Root landing response for direct backend health check."""
    return {"service": settings.app_name, "docs": "/docs", "health": "/api/health"}
