import logging
import os
from pathlib import Path, PurePosixPath
from tempfile import NamedTemporaryFile

logger = logging.getLogger(__name__)


class LocalStorageService:
    """Store images beneath the existing, mounted image storage directory."""

    def __init__(self, root: Path):
        if not root.is_absolute():
            raise ValueError("Image storage root must be an absolute path.")
        self.root = root.resolve(strict=True)
        if not self.root.is_dir():
            raise NotADirectoryError(f"Image storage root is not a directory: {root}")

    def resolve_path(self, *, s3_key: str) -> Path:
        # s3_key is retained as the existing database/API field name. For local
        # images it contains the same relative images/<device>/<image> key.
        key = PurePosixPath(s3_key)
        if (
            not s3_key
            or "\\" in s3_key
            or key.is_absolute()
            or ".." in key.parts
            or key.parts[:1] != ("images",)
        ):
            raise ValueError("Invalid image storage key.")

        path = (self.root / key).resolve()
        if not path.is_relative_to(self.root):
            raise ValueError("Image storage key escapes the storage directory.")
        return path

    def upload_bytes(
        self,
        *,
        file_bytes: bytes,
        s3_key: str,
        content_type: str,
    ) -> None:
        path = self.resolve_path(s3_key=s3_key)
        path.parent.mkdir(parents=True, exist_ok=True)
        temporary_path: Path | None = None

        try:
            # Write beside the destination so replacement is atomic on this disk.
            # Other containers never see a partially written image.
            with NamedTemporaryFile(
                mode="wb",
                prefix=".upload-",
                dir=path.parent,
                delete=False,
            ) as temporary_file:
                temporary_path = Path(temporary_file.name)
                temporary_file.write(file_bytes)
                temporary_file.flush()
                os.fsync(temporary_file.fileno())

            os.replace(temporary_path, path)
        except OSError:
            logger.exception("Local image upload failed", extra={"image_key": s3_key})
            raise
        finally:
            if temporary_path is not None:
                temporary_path.unlink(missing_ok=True)

        logger.info(
            "Local image upload completed",
            extra={"image_key": s3_key, "content_type": content_type},
        )

    def download_bytes(self, *, s3_key: str) -> bytes:
        return self.resolve_path(s3_key=s3_key).read_bytes()

