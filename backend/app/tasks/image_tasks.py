import logging
import asyncio
from uuid import UUID
from sqlalchemy import select
from app.core.celery_app import celery_app
from app.db.session import async_session
from app.models.device import Device
from app.models.image import Image
from app.services.storage_service import StorageService
from app.services.ml_model_service import predict_moisture
from app.db.session import engine

logger = logging.getLogger(__name__)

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
    logger.info("Prediction task received", extra={"image_id": image_id})
    try:
        asyncio.run(_run_prediction_task(UUID(image_id)))
    except Exception:
        logger.exception("Prediction task execution failed", extra={"image_id": image_id})
        raise

async def _predict_image_async(image_id: UUID) -> None:
    async with async_session() as db:
        result = await db.execute(
            select(Image).where(Image.image_id == image_id)
        )
        image = result.scalar_one_or_none()
        if image is None:
            logger.warning("Prediction task image not found", extra={"image_id": str(image_id)})
            return
        try:
            image.status = "processing"
            await db.commit()
            logger.info(
                "Prediction started",
                extra={
                    "image_id": str(image.image_id),
                    "device_id": str(image.device_id),
                    "status": image.status,
                },
            )
            storage = StorageService()
            image_bytes = storage.download_bytes(s3_key=image.s3_key)
            prediction = run_model_prediction(image_bytes)
            image.status = "completed"
            image.prediction = prediction
            image.error_message = None
            await db.commit()
            logger.info(
                "Prediction completed",
                extra={
                    "image_id": str(image.image_id),
                    "device_id": str(image.device_id),
                    "prediction": image.prediction,
                    "status": image.status,
                },
            )
        except Exception as exc:
            await db.rollback()
            image.status = "failed"
            image.error_message = str(exc)
            await db.commit()
            logger.exception(
                "Prediction failed",
                extra={
                    "image_id": str(image.image_id),
                    "device_id": str(image.device_id),
                    "status": image.status,
                },
            )

async def _run_prediction_task(image_id: UUID) -> None:
    try:
        await _predict_image_async(image_id)
    finally:
        await engine.dispose()