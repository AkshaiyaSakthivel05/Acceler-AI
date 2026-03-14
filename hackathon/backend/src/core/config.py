"""Application configuration using pydantic-settings"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from pathlib import Path


class Settings(BaseSettings):
    """Application settings with environment variable support"""

    # API Settings
    api_title: str = "IFAVHUB Startup Ecosystem API"
    api_version: str = "1.0.0"
    api_prefix: str = "/api"

    # Database
    database_url: str = "sqlite:///./startup_ecosystem.db"

    # OpenRouter AI
    api_key: str  # Required from .env
    openrouter_base_url: str = "https://openrouter.ai/api/v1/chat/completions"
    default_ai_model: str = "arcee-ai/trinity-mini:free"

    # CORS
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # File Upload
    max_upload_size: int = 10_000_000  # 10MB
    allowed_file_types: list[str] = [".pdf"]

    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).parent.parent.parent.parent / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()
