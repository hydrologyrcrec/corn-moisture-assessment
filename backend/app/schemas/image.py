from datetime import datetime
from typing import Any
from uuid import UUID
from pydantic import BaseModel

class ImageUploadResponse(BaseModel):
    image_id: UUID
    device_id: UUID
    status: str

class ImagePredictionResponse(BaseModel):
    image_id: UUID
    device_id: UUID
    status: str
    prediction: float | None = None
    error_message: str | None = None
    created_at: datetime
    updated_at: datetime
    image_url: str | None = None

class ImageHistoryResponse(BaseModel):
    images: list[ImagePredictionResponse]