from pydantic import BaseModel, Field
from uuid import UUID

class DeviceBootstrapRequest(BaseModel):
    device_id: str = Field(default="")

class DeviceBootstrapResponse(BaseModel):
    device_id: UUID
    is_new_device: bool