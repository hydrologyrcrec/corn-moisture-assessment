from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    APP_NAME: str = "Corn MoistureIQ  API"
    API_PREFIX: str = "/api"
    LOG_LEVEL: str = "INFO"
    DATABASE_URL: str
    DB_ECHO: bool = False
    # Redis is used by Celery as the message queue.
    REDIS_URL: str
    # S3 stores the raw uploaded images.
    AWS_ACCESS_KEY_ID: str | None = None
    AWS_SECRET_ACCESS_KEY: str | None = None
    AWS_REGION: str
    FRONTEND_ALLOWED_ORIGINS: str
    S3_BUCKET_NAME: str
    MODEL_S3_KEY: str
    RDS_CA_BUNDLE_PATH: str | None = None
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )
    @property
    def allowed_origins_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.FRONTEND_ALLOWED_ORIGINS.split(",")
            if origin.strip()
        ]

settings = Settings()