from uuid import UUID, uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.device import Device

async def registration_check(
    db: AsyncSession,
    incoming_device_id: str,
) -> tuple[Device, bool]:
    cleaned = (incoming_device_id or "").strip()

    # 🔹 Case 1: Client sent a device_id
    if cleaned:
        try:
            parsed_uuid = UUID(cleaned)

            result = await db.execute(
                select(Device).where(Device.device_id == parsed_uuid)
            )
            existing_device = result.scalar_one_or_none()

            # Found in DB
            if existing_device:
                return existing_device, False

            # NOT found → DB lost case
            # Re-create SAME device_id
            restored_device = Device(device_id=parsed_uuid)
            db.add(restored_device)
            await db.commit()
            await db.refresh(restored_device)

            return restored_device, True  # treat as "new" from DB POV

        except ValueError:
            print("Invalid UUID received:", cleaned)
            pass

    # 🔹 Case 2: No device_id provided
    new_device = Device(device_id=uuid4())
    db.add(new_device)
    await db.commit()
    await db.refresh(new_device)

    return new_device, True