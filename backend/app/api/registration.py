import logging
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.device import (
    DeviceBootstrapRequest,
    DeviceBootstrapResponse,
)
from app.services.device_service import registration_check

router = APIRouter(prefix="/registration", tags=["Registration"])
logger = logging.getLogger(__name__)

@router.post("", response_model=DeviceBootstrapResponse)
async def registration_check_endpoint(
    payload: DeviceBootstrapRequest,
    db: AsyncSession = Depends(get_db),
) -> DeviceBootstrapResponse:
    logger.info(
        "Device registration request received",
        extra={"device_id": payload.device_id or None},
    )
    device, is_new_device = await registration_check(db, payload.device_id)
    return DeviceBootstrapResponse(
        device_id=device.device_id,
        is_new_device=is_new_device,
    )