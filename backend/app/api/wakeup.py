import logging
from datetime import datetime, timezone

from fastapi import APIRouter

from app.schemas.wakeup import WakeupResponse


router = APIRouter(prefix="/wakeup", tags=["Wakeup"])
logger = logging.getLogger(__name__)


@router.get("", response_model=WakeupResponse)
async def wakeup_endpoint() -> WakeupResponse:
    """
    Lightweight keep-alive endpoint.

    Intended to be called periodically by an external cron service
    to keep the application instance active.

    This endpoint intentionally performs no database or external
    service operations.
    """
    logger.info("Wakeup request received")

    return WakeupResponse(
        status="ok",
        timestamp=datetime.now(timezone.utc),
    )