import logging
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.image import ImageHistoryResponse, ImagePredictionResponse
from app.services.image_service import ImageService
router = APIRouter(prefix="/predictions", tags=["Predictions"])
logger = logging.getLogger(__name__)

@router.get(
    "/devices/{device_id}/images/{image_id}",
    response_model=ImagePredictionResponse,
)
async def get_image_prediction(
    device_id: UUID,
    image_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    image_data = await service.get_image_by_device_and_image(
        device_id=device_id,
        image_id=image_id,
    )

    if image_data is None:
        raise HTTPException(status_code=404, detail="Image not found for this device.")

    image = image_data["image"]

    return ImagePredictionResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        status=image.status,
        prediction=image.prediction,
        error_message=image.error_message,
        image_desc=image.image_desc,
        created_at=image.created_at,
        updated_at=image.updated_at,
        image_url=image_data["image_url"],
    )

@router.get(
    "/history/devices/{device_id}",
    response_model=ImageHistoryResponse,
)
async def get_image_history(
    device_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)
    images = await service.get_images_by_device(device_id=device_id)

    return ImageHistoryResponse(
        images=[
            ImagePredictionResponse(
                image_id=image_data["image"].image_id,
                device_id=image_data["image"].device_id,
                status=image_data["image"].status,
                prediction=image_data["image"].prediction,
                error_message=image_data["image"].error_message,
                image_desc=image_data["image"].image_desc,
                created_at=image_data["image"].created_at,
                updated_at=image_data["image"].updated_at,
                image_url=image_data["image_url"],
            )
            for image_data in images
        ]
    )

@router.get(
    "/devices/{device_id}",
    response_model=ImagePredictionResponse,
)
async def get_latest_image_result(
    device_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)
    image_data = await service.get_latest_image_by_device(device_id=device_id)

    if image_data is None:
        raise HTTPException(
            status_code=404,
            detail="No image records found.",
        )

    image = image_data["image"]

    return ImagePredictionResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        status=image.status,
        prediction=image.prediction,
        error_message=image.error_message,
        image_desc=image.image_desc,
        created_at=image.created_at,
        updated_at=image.updated_at,
        image_url=image_data["image_url"],
    )