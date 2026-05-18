from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field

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
    image_desc: str = ""
    created_at: datetime
    updated_at: datetime
    image_url: str | None = None

class ImageHistoryResponse(BaseModel):
    images: list[ImagePredictionResponse]

class ImageDescriptionCreateRequest(BaseModel):
    image_id: UUID
    device_id: UUID
    image_desc: str = Field(default="", max_length=2000)

class ImageDescriptionEditRequest(BaseModel):
    image_id: UUID
    device_id: UUID
    new_description: str = Field(default="", max_length=2000)

class ImageIdentityRequest(BaseModel):
    image_id: UUID
    device_id: UUID

class DeviceImagesDeleteRequest(BaseModel):
    device_id: UUID

class ImageMutationResponse(BaseModel):
    image_id: UUID
    device_id: UUID
    image_desc: str = ""
    message: str

class DeleteResponse(BaseModel):
    deleted_count: int
    message: str