import boto3
from app.core.config import settings

class StorageService:
    """
    What:
        Handles S3 upload/download logic.
    Why:
        API routes and Celery tasks should not directly know boto3 details.
        This keeps storage logic reusable and easy to replace later.
    """

    def __init__(self):
        self.client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION,
        )
        self.bucket = settings.S3_BUCKET_NAME

    def upload_bytes(self, *, file_bytes: bytes, s3_key: str, content_type: str) -> None:
        self.client.put_object(
            Bucket=self.bucket,
            Key=s3_key,
            Body=file_bytes,
            ContentType=content_type,
        )

    def download_bytes(self, *, s3_key: str) -> bytes:
        response = self.client.get_object(
            Bucket=self.bucket,
            Key=s3_key,
        )
        return response["Body"].read()