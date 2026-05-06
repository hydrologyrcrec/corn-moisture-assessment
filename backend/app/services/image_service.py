import logging
import uuid
from uuid import UUID
from fastapi import UploadFile
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.image import Image
from app.services.storage_service import StorageService
logger = logging.getLogger(__name__)

class ImageService:
    """
    What:
        Coordinates image DB creation, S3 upload, DB reads, and image URL generation.
    Why:
        The API route should stay thin. Business logic belongs in services.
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

        try:
            self.storage.upload_bytes(
                file_bytes=file_bytes,
                s3_key=s3_key,
                content_type=image_file.content_type,
            )
        except Exception:
            logger.exception(
                "Image upload to storage failed",
                extra={
                    "image_id": str(image_id),
                    "device_id": str(device_id),
                    "s3_key": s3_key,
                },
            )
            raise

        image = Image(
            image_id=image_id,
            device_id=device_id,
            s3_key=s3_key,
            status="queued",
        )

        self.db.add(image)
        try:
            await self.db.commit()
            await self.db.refresh(image)
        except Exception:
            await self.db.rollback()
            logger.exception(
                "Image upload job creation failed",
                extra={
                    "image_id": str(image_id),
                    "device_id": str(device_id),
                    "s3_key": s3_key,
                    "status": "queued",
                },
            )
            raise

        logger.info(
            "Image upload job created",
            extra={
                "image_id": str(image.image_id),
                "device_id": str(image.device_id),
                "s3_key": image.s3_key,
                "status": image.status,
            },
        )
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
        result = await self.db.execute(
            select(Image).where(
                Image.image_id == image_id,
                Image.device_id == device_id,
            )
        )

        image = result.scalar_one_or_none()
        if image is None:
            return None
        image_url = self.storage.generate_presigned_get_url(
            s3_key=image.s3_key,
        )
        return {
            "image": image,
            "image_url": image_url,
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
                "image_url": self.storage.generate_presigned_get_url(
                    s3_key=image.s3_key,
                ),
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
        image_url = self.storage.generate_presigned_get_url(
            s3_key=image.s3_key,
        )
        return {
            "image": image,
            "image_url": image_url,
        }