import logging
from uuid import UUID
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.image import (
    DeleteResponse,
    DeviceImagesDeleteRequest,
    ImageDescriptionCreateRequest,
    ImageDescriptionEditRequest,
    ImageIdentityRequest,
    ImageMutationResponse,
    ImageUploadResponse,
)
from app.services.image_service import ImageService
from app.tasks.image_tasks import predict_image_task

router = APIRouter(prefix="/images", tags=["Images"])
logger = logging.getLogger(__name__)

@router.get(
    "/devices/{device_id}/images/{image_id}/content",
    response_class=FileResponse,
)
async def get_local_image_content(
    device_id: UUID,
    image_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)
    path = await service.get_local_image_path(
        device_id=device_id,
        image_id=image_id,
    )
    if path is None:
        raise HTTPException(status_code=404, detail="Image not found for this device.")

    return FileResponse(
        path=path,
        media_type="image/png" if path.suffix.lower() == ".png" else "image/jpeg",
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.post("/upload", response_model=ImageUploadResponse)
async def upload_image(
    device_id: UUID = Form(...),
    image_file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    try:
        image = await service.create_image_job(
            device_id=device_id,
            image_file=image_file,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    try:
        predict_image_task.delay(str(image.image_id))
    except Exception:
        logger.exception("Prediction task enqueue failed")
        raise HTTPException(status_code=500, detail="Failed to queue prediction task.")

    return ImageUploadResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        status=image.status,
    )


@router.post("/add-description", response_model=ImageMutationResponse)
async def add_image_description(
    payload: ImageDescriptionCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    try:
        image = await service.add_description(
            device_id=payload.device_id,
            image_id=payload.image_id,
            image_desc=payload.image_desc,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if image is None:
        raise HTTPException(status_code=404, detail="Image not found for this device.")

    return ImageMutationResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        image_desc=image.image_desc,
        message="Description added successfully.",
    )


@router.patch("/edit-description", response_model=ImageMutationResponse)
async def edit_image_description(
    payload: ImageDescriptionEditRequest,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    image = await service.edit_description(
        device_id=payload.device_id,
        image_id=payload.image_id,
        new_description=payload.new_description,
    )

    if image is None:
        raise HTTPException(status_code=404, detail="Image not found for this device.")

    return ImageMutationResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        image_desc=image.image_desc,
        message="Description updated successfully.",
    )


@router.delete("/del-description", response_model=ImageMutationResponse)
async def delete_image_description(
    payload: ImageIdentityRequest,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    image = await service.delete_description(
        device_id=payload.device_id,
        image_id=payload.image_id,
    )

    if image is None:
        raise HTTPException(status_code=404, detail="Image not found for this device.")

    return ImageMutationResponse(
        image_id=image.image_id,
        device_id=image.device_id,
        image_desc=image.image_desc,
        message="Description deleted successfully.",
    )


@router.delete("/delete", response_model=DeleteResponse)
async def delete_image(
    payload: ImageIdentityRequest,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    deleted_count = await service.delete_image(
        device_id=payload.device_id,
        image_id=payload.image_id,
    )

    if deleted_count == 0:
        raise HTTPException(status_code=404, detail="Image not found for this device.")

    return DeleteResponse(
        deleted_count=deleted_count,
        message="Image deleted successfully.",
    )


@router.delete("/delete-all", response_model=DeleteResponse)
async def delete_all_images(
    payload: DeviceImagesDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    service = ImageService(db)

    deleted_count = await service.delete_all_images_by_device(
        device_id=payload.device_id,
    )

    return DeleteResponse(
        deleted_count=deleted_count,
        message="Image history deleted successfully.",
    )
