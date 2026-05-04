from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    APP_NAME: str = "Corn Moisture Assessment API"
    API_PREFIX: str = "/api"

    DATABASE_URL: str
    DB_ECHO: bool = False

    RDS_CA_BUNDLE_PATH: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

settings = Settings()