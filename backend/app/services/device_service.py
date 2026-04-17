from uuid import UUID, uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.device import Device

async def bootstrap_device(
    db: AsyncSession,
    incoming_device_id: str,
) -> tuple[Device, bool]:
    cleaned = (incoming_device_id or "").strip()

    if cleaned:
        try:
            parsed_uuid = UUID(cleaned)
            result = await db.execute(
                select(Device).where(Device.device_id == parsed_uuid)
            )
            existing_device = result.scalar_one_or_none()
            if existing_device:
                return existing_device, False
        except ValueError:
            pass

    new_device = Device(device_id=uuid4())
    db.add(new_device)
    await db.commit()
    await db.refresh(new_device)

    return new_device, True