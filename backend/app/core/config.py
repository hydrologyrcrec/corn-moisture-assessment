from pathlib import Path
from urllib.parse import urlsplit

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Corn MoistureIQ  API"
    API_PREFIX: str = "/api"
    LOG_LEVEL: str = "INFO"
    DATABASE_URL: str
    DB_ECHO: bool = False
    # Redis is used by Celery as the message queue.
    REDIS_URL: str

    # Controls all image uploads, prediction reads and image URLs.
    USE_S3_UPLOADS: bool = True
    IMAGE_STORAGE_ROOT: Path = Path("/app/images")
    # Full public API URL, including /api, for locally stored image links.
    PUBLIC_API_BASE_URL: str | None = None

    # Optional for local images. Keep these if model weights are downloaded
    # from S3. Credentials may also come from an IAM role.
    AWS_ACCESS_KEY_ID: str | None = None
    AWS_SECRET_ACCESS_KEY: str | None = None
    AWS_REGION: str | None = None
    S3_BUCKET_NAME: str | None = None
    MODEL_S3_KEY: str | None = None

    FRONTEND_ALLOWED_ORIGINS: str
    RDS_CA_BUNDLE_PATH: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

    @model_validator(mode="after")
    def validate_image_storage(self) -> "Settings":
        if self.USE_S3_UPLOADS:
            if not self.AWS_REGION or not self.S3_BUCKET_NAME:
                raise ValueError(
                    "AWS_REGION and S3_BUCKET_NAME are required when "
                    "USE_S3_UPLOADS=true."
                )
        else:
            if not self.IMAGE_STORAGE_ROOT.is_absolute():
                raise ValueError("IMAGE_STORAGE_ROOT must be an absolute path.")
            if not self.PUBLIC_API_BASE_URL:
                raise ValueError(
                    "PUBLIC_API_BASE_URL is required when USE_S3_UPLOADS=false."
                )

        if self.PUBLIC_API_BASE_URL:
            url = urlsplit(self.PUBLIC_API_BASE_URL)
            if (
                url.scheme not in {"http", "https"}
                or not url.netloc
                or url.username is not None
                or url.password is not None
                or url.query
                or url.fragment
            ):
                raise ValueError(
                    "PUBLIC_API_BASE_URL must be an absolute HTTP(S) API URL "
                    "without credentials, query parameters, or a fragment."
                )
            self.PUBLIC_API_BASE_URL = self.PUBLIC_API_BASE_URL.rstrip("/")

        return self

    @property
    def allowed_origins_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.FRONTEND_ALLOWED_ORIGINS.split(",")
            if origin.strip()
        ]


settings = Settings()

