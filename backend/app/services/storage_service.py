from pathlib import Path
from typing import cast

from app.core.config import settings
from app.services.storage.local_storage_service import LocalStorageService
from app.services.storage.s3_storage_service import S3StorageService


class StorageService:
    """Use the configured backend for every image operation."""

    def __init__(self):
        self.uses_s3_uploads: bool = settings.USE_S3_UPLOADS
        self._backend: S3StorageService | LocalStorageService | None = None

    def _get_backend(self) -> S3StorageService | LocalStorageService:
        if self._backend is None:
            self._backend = (
                S3StorageService()
                if self.uses_s3_uploads
                else LocalStorageService(settings.IMAGE_STORAGE_ROOT)
            )
        return self._backend

    def upload_bytes(
        self,
        *,
        file_bytes: bytes,
        s3_key: str,
        content_type: str,
    ) -> None:
        self._get_backend().upload_bytes(
            file_bytes=file_bytes,
            s3_key=s3_key,
            content_type=content_type,
        )

    def download_bytes(self, *, s3_key: str) -> bytes:
        return self._get_backend().download_bytes(s3_key=s3_key)

    def generate_presigned_get_url(
        self,
        *,
        s3_key: str,
        expires_in: int = 3600,
    ) -> str:
        if not self.uses_s3_uploads:
            raise ValueError("Presigned URLs are only available in S3 mode.")
        backend = cast(S3StorageService, self._get_backend())
        return backend.generate_presigned_get_url(
            s3_key=s3_key,
            expires_in=expires_in,
        )

    def get_local_path(self, *, s3_key: str) -> Path:
        if self.uses_s3_uploads:
            raise ValueError("Local image paths are only available in local mode.")
        backend = cast(LocalStorageService, self._get_backend())
        return backend.resolve_path(s3_key=s3_key)
