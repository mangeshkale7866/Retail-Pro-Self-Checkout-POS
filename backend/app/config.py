from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Retail Pro Self-Checkout API"
    # SQLite works out of the box. For Docker PostgreSQL, set DATABASE_URL in .env.
    database_url: str = "sqlite+aiosqlite:///./retail_pro.db"
    allowed_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


settings = Settings()
