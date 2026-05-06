import logging
from uuid import UUID
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.image import ImagePredictionResponse, ImageUploadResponse, ImageHistoryResponse
from app.services.image_service import ImageService
from app.tasks.image_tasks import predict_image_task

router = APIRouter(prefix="", tags=["Images"])
logger = logging.getLogger(__name__)

@router.post("/images/upload", response_model=ImageUploadResponse)
async def upload_image(
    device_id: UUID = Form(...),
    image_file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """
    What:
        Receives image from frontend, stores it, creates DB row,
        and queues background prediction.
    Why:
        The frontend should not wait for ML prediction to finish.
    """

    service = ImageService(db)
    logger.info(
        "Image upload request received",
        extra={"device_id": str(device_id), "file_name": image_file.filename},
    )
    try:
        image = await service.create_image_job(
            device_id=device_id,
            image_file=image_file,
        )
    except ValueError as exc:
        logger.warning(
            "Image upload rejected",
            extra={"device_id": str(device_id), "content_type": image_file.content_type},
        )
        raise HTTPException(status_code=400, detail=str(exc))
    try:
        predict_image_task.delay(str(image.image_id))
    except Exception:
        logger.exception(
            "Prediction task enqueue failed",
            extra={
                "image_id": str(image.image_id),
                "device_id": str(image.device_id),
                "status": image.status,
            },
        )
        raise HTTPException(status_code=500, detail="Failed to queue prediction task.")
    logger.info(
        "Prediction task enqueued",
        extra={
            "image_id": str(image.image_id),
            "device_id": str(image.device_id),
            "status": image.status,
        },
    )
    return ImageUploadResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        status=image.status,
    )

@router.get(
    "/predictions/devices/{device_id}/images/{image_id}",
    response_model=ImagePredictionResponse,
)
async def get_image_prediction(
    device_id: UUID,
    image_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """
    What:
        Fetch prediction using BOTH device_id and image_id.
    Why:
        Prevents accessing images that don't belong to the device.
        Adds an extra layer of validation/security.
    """

    service = ImageService(db)
    logger.info(
        "Prediction lookup request received",
        extra={"image_id": str(image_id), "device_id": str(device_id)},
    )
    image_data = await service.get_image_by_device_and_image(
        device_id=device_id,
        image_id=image_id,
    )
    if image_data is None:
        raise HTTPException(
            status_code=404,
            detail="Image not found for this device.",
        )

    image = image_data["image"]

    return ImagePredictionResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        status=image.status,
        prediction=image.prediction,
        error_message=image.error_message,
        created_at=image.created_at,
        updated_at=image.updated_at,
        image_url=image_data["image_url"],
    )

@router.get(
    "/predictions/history/devices/{device_id}",
    response_model=ImageHistoryResponse,
)
async def get_image_history(
    device_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """
    What:
        Fetch all image prediction records for a device.
    Why:
        Lets frontend show prediction history for that device.
    """

    service = ImageService(db)
    logger.info(
        "Prediction history request received",
        extra={"device_id": str(device_id)},
    )
    images = await service.get_images_by_device(device_id=device_id)
    print("images", images)

    return ImageHistoryResponse(
        images=[
            ImagePredictionResponse(
                image_id=image_data["image"].image_id,
                device_id=image_data["image"].device_id,
                status=image_data["image"].status,
                prediction=image_data["image"].prediction,
                error_message=image_data["image"].error_message,
                created_at=image_data["image"].created_at,
                updated_at=image_data["image"].updated_at,
                image_url=image_data["image_url"],
            )
            for image_data in images
        ]
    )

@router.get(
    "/predictions/devices/{device_id}",
    response_model=ImagePredictionResponse,
)
async def get_latest_image_result(
    device_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """
    What:
        Fetch the most recent image prediction record for a device.
    Why:
        Lets frontend quickly show the latest uploaded image result.
    """

    service = ImageService(db)
    logger.info(
        "Latest prediction request received",
        extra={"device_id": str(device_id)},
    )
    image_data = await service.get_latest_image_by_device(device_id=device_id)
    print("image_data", image_data)

    if image_data is None:
        raise HTTPException(
            status_code=404,
            detail="No image records found for this device.",
        )

    image = image_data["image"]

    return ImagePredictionResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        status=image.status,
        prediction=image.prediction,
        error_message=image.error_message,
        created_at=image.created_at,
        updated_at=image.updated_at,
        image_url=image_data["image_url"],
    )