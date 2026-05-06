import uuid
from uuid import UUID
from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.image import Image
from app.services.storage_service import StorageService
from sqlalchemy import select, desc

class ImageService:
    """
    What:
        Coordinates image DB creation and S3 upload.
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

        # s3_key is the exact storage path inside your S3 bucket.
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
        )

        self.db.add(image)
        await self.db.commit()
        await self.db.refresh(image)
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
    ) -> Image | None:
        """
        What:
            Fetch image only if BOTH device_id and image_id match.
        Why:
            Ensures strict ownership validation.
        """

        result = await self.db.execute(
            select(Image).where(
                Image.image_id == image_id,
                Image.device_id == device_id,
            )
        )

        return result.scalar_one_or_none()
    
    async def get_images_by_device(self, device_id: UUID) -> list[Image]:
        result = await self.db.execute(
            select(Image)
            .where(Image.device_id == device_id)
            .order_by(desc(Image.created_at))
        )
        return list(result.scalars().all())


    async def get_latest_image_by_device(self, device_id: UUID) -> Image | None:
        result = await self.db.execute(
            select(Image)
            .where(Image.device_id == device_id)
            .order_by(desc(Image.created_at))
            .limit(1)
        )
        return result.scalar_one_or_none()