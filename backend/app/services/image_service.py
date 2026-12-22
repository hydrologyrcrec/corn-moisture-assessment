import logging
import uuid
from uuid import UUID
from pathlib import Path
from fastapi import UploadFile
from sqlalchemy import delete, desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.models.image import Image
from app.services.storage_service import StorageService
logger = logging.getLogger(__name__)

class ImageService:
    """
    Handles image upload jobs, reads, descriptions, and deletes.
    API routes should stay thin.
    """

    ALLOWED_CONTENT_TYPES = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
    }

    def __init__(self, db: AsyncSession):
        self.db = db
        self.storage = StorageService()

    async def create_image_job(
        self,
        *,
        device_id: UUID,
        image_file: UploadFile,
    ) -> Image:
        if image_file.content_type not in self.ALLOWED_CONTENT_TYPES:
            raise ValueError("Only JPEG and PNG images are supported.")

        image_id = uuid.uuid4()
        extension = self.ALLOWED_CONTENT_TYPES[image_file.content_type]
        s3_key = f"images/{device_id}/{image_id}{extension}"

        file_bytes = await image_file.read()

        self.storage.upload_bytes(
            file_bytes=file_bytes,
            s3_key=s3_key,
            content_type=image_file.content_type,
        )

        image = Image(
            image_id=image_id,
            device_id=device_id,
            s3_key=s3_key,
            status="queued",
            image_desc="",
        )

        self.db.add(image)

        try:
            await self.db.commit()
            await self.db.refresh(image)
        except Exception:
            await self.db.rollback()
            logger.exception("Image upload job creation failed")
            raise

        return image

    async def get_image(self, *, image_id: UUID) -> Image | None:
        result = await self.db.execute(
            select(Image).where(Image.image_id == image_id)
        )
        return result.scalar_one_or_none()

    async def get_image_by_device_and_image(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
    ) -> dict | None:
        image = await self._get_owned_image(device_id=device_id, image_id=image_id)

        if image is None:
            return None

        return {
            "image": image,
            "image_url": self._get_image_url(image),
        }

    async def get_images_by_device(self, device_id: UUID) -> list[dict]:
        result = await self.db.execute(
            select(Image)
            .where(Image.device_id == device_id)
            .order_by(desc(Image.created_at))
        )

        images = result.scalars().all()

        return [
            {
                "image": image,
                "image_url": self._get_image_url(image),
            }
            for image in images
        ]

    async def get_latest_image_by_device(self, device_id: UUID) -> dict | None:
        result = await self.db.execute(
            select(Image)
            .where(Image.device_id == device_id)
            .order_by(desc(Image.created_at))
            .limit(1)
        )

        image = result.scalar_one_or_none()

        if image is None:
            return None

        return {
            "image": image,
            "image_url": self._get_image_url(image),
        }

    def _get_image_url(self, image: Image) -> str:
        if not self.storage.uses_s3_uploads:
            if not settings.PUBLIC_API_BASE_URL:
                raise ValueError(
                    "PUBLIC_API_BASE_URL is required to serve local images."
                )
            return (
                f"{settings.PUBLIC_API_BASE_URL}/images/devices/"
                f"{image.device_id}/images/{image.image_id}/content"
            )

        return self.storage.generate_presigned_get_url(s3_key=image.s3_key)

    async def get_local_image_path(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
    ) -> Path | None:
        image = await self._get_owned_image(
            device_id=device_id,
            image_id=image_id,
        )
        if image is None or self.storage.uses_s3_uploads:
            return None

        path = self.storage.get_local_path(s3_key=image.s3_key)
        return path if path.is_file() else None

    async def add_description(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
        image_desc: str,
    ) -> Image | None:
        image = await self._get_owned_image(device_id=device_id, image_id=image_id)

        if image is None:
            return None

        if image.image_desc:
            raise ValueError("Description already exists. Use edit-description instead.")

        image.image_desc = image_desc.strip()
        await self.db.commit()
        await self.db.refresh(image)

        return image

    async def edit_description(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
        new_description: str,
    ) -> Image | None:
        image = await self._get_owned_image(device_id=device_id, image_id=image_id)

        if image is None:
            return None

        image.image_desc = new_description.strip()
        await self.db.commit()
        await self.db.refresh(image)

        return image

    async def delete_description(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
    ) -> Image | None:
        image = await self._get_owned_image(device_id=device_id, image_id=image_id)

        if image is None:
            return None

        image.image_desc = ""
        await self.db.commit()
        await self.db.refresh(image)

        return image

    async def delete_image(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
    ) -> int:
        image = await self._get_owned_image(device_id=device_id, image_id=image_id)

        if image is None:
            return 0

        # Preserve existing behavior: delete the DB record, retain the stored file.
        await self.db.delete(image)
        await self.db.commit()

        return 1

    async def delete_all_images_by_device(self, *, device_id: UUID) -> int:
        result = await self.db.execute(
            delete(Image)
            .where(Image.device_id == device_id)
            .returning(Image.image_id)
        )

        deleted_rows = result.scalars().all()
        await self.db.commit()

        return len(deleted_rows)

    async def _get_owned_image(
        self,
        *,
        device_id: UUID,
        image_id: UUID,
    ) -> Image | None:
        result = await self.db.execute(
            select(Image).where(
                Image.image_id == image_id,
                Image.device_id == device_id,
            )
        )

        return result.scalar_one_or_none()
