from datetime import datetime

from pydantic import BaseModel


class WakeupResponse(BaseModel):
    status: str
    timestamp: datetime