import asyncio
from uuid import UUID
from sqlalchemy import select
from app.core.celery_app import celery_app
from app.db.session import async_session
from app.models.image import Image
from app.models.device import Device
from app.models.image import Image
from app.services.storage_service import StorageService
from app.services.ml_model_service import predict_moisture

def run_model_prediction(image_bytes: bytes) -> float:
    """
    What:
        Runs ML model prediction on uploaded image bytes.
    Why:
        Keeps model inference isolated from Celery and DB logic.
    """
    moisture_percentage = predict_moisture(image_bytes)
    return moisture_percentage

@celery_app.task(name="predict_image")
def predict_image_task(image_id: str) -> None:
    """
    What:
        Celery entry point.
    Why:
        Celery workers are usually synchronous processes, while your DB layer
        is async. So this sync task safely runs the async function below.
    """
    asyncio.run(_predict_image_async(UUID(image_id)))

async def _predict_image_async(image_id: UUID) -> None:
    async with async_session() as db:
        result = await db.execute(
            select(Image).where(Image.image_id == image_id)
        )
        image = result.scalar_one_or_none()
        if image is None:
            return
        try:
            image.status = "processing"
            await db.commit()
            storage = StorageService()
            image_bytes = storage.download_bytes(s3_key=image.s3_key)
            prediction = run_model_prediction(image_bytes)
            image.status = "completed"
            image.prediction = prediction
            image.error_message = None
            await db.commit()
        except Exception as exc:
            await db.rollback()
            image.status = "failed"
            image.error_message = str(exc)
            await db.commit()