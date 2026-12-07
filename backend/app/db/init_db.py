import logging

from backend.app.db.base import Base
from backend.app.db.session import engine
from app.models.device import Device
from app.models.image import Image

logger = logging.getLogger(__name__)


async def init_db() -> None:
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception:
        logger.exception("Database initialization failed")
        raise
    logger.info("Database initialization completed")