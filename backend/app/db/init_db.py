from app.db.base import Base
from app.db.session import engine
from app.models.device import Device
from app.models.image import Image

async def init_db() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)