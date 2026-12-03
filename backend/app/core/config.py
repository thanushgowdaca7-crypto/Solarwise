"""Application settings loaded from environment variables."""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed backend configuration sourced from environment or .env file."""

    app_name: str = "SolarWise API"
    environment: str = "development"
    frontend_origin: str = "http://localhost:5173"

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    database_url: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def is_supabase_configured(self) -> bool:
        """Return True when Supabase URL and at least one API key are set."""
        return bool(self.supabase_url and (self.supabase_service_role_key or self.supabase_anon_key))

    @property
    def is_postgres_configured(self) -> bool:
        """Return True when a direct PostgreSQL connection string is set."""
        return bool(self.database_url)


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
