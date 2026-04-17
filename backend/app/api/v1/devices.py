from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.device import (
    DeviceBootstrapRequest,
    DeviceBootstrapResponse,
)
from app.services.device_service import bootstrap_device

router = APIRouter(prefix="/devices", tags=["devices"])

@router.post("/bootstrap", response_model=DeviceBootstrapResponse)
async def bootstrap_device_endpoint(
    payload: DeviceBootstrapRequest,
    db: AsyncSession = Depends(get_db),
) -> DeviceBootstrapResponse:
    device, is_new_device = await bootstrap_device(db, payload.device_id)
    return DeviceBootstrapResponse(
        device_id=device.device_id,
        is_new_device=is_new_device,
    )