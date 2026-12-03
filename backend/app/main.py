"""SolarWise FastAPI entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routers import assessments, health, locations, rooftop

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.2.0",
    description="Independent rooftop solar planning and savings estimation platform for Indian households and small businesses.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_origin,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(assessments.router, prefix="/api")
app.include_router(locations.router, prefix="/api")
app.include_router(rooftop.router, prefix="/api")


@app.get("/")
def root() -> dict[str, str]:
    """Root landing response for direct backend health check."""
    return {"service": settings.app_name, "docs": "/docs", "health": "/api/health"}
