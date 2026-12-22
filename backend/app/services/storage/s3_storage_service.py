import logging
import boto3
from botocore.exceptions import BotoCoreError, ClientError
from app.core.config import settings
logger = logging.getLogger(__name__)

class S3StorageService:
    """
    What:
        Handles S3 upload/download logic.
    Why:
        API routes and Celery tasks should not directly know boto3 details.
        This keeps storage logic reusable and easy to replace later.
    """

    def __init__(self):
        if not settings.AWS_REGION or not settings.S3_BUCKET_NAME:
            raise ValueError(
                "AWS_REGION and S3_BUCKET_NAME are required to access S3 images."
            )
        self.client = boto3.client(
            "s3",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        )
        self.bucket = settings.S3_BUCKET_NAME

    def upload_bytes(self, *, file_bytes: bytes, s3_key: str, content_type: str) -> None:
        logger.info(
            "S3 upload started",
            extra={"s3_key": s3_key, "bucket": self.bucket, "content_type": content_type},
        )
        try:
            self.client.put_object(
                Bucket=self.bucket,
                Key=s3_key,
                Body=file_bytes,
                ContentType=content_type,
            )
        except (BotoCoreError, ClientError):
            logger.exception(
                "S3 upload failed",
                extra={"s3_key": s3_key, "bucket": self.bucket},
            )
            raise
        logger.info(
            "S3 upload completed",
            extra={"s3_key": s3_key, "bucket": self.bucket},
        )

    def download_bytes(self, *, s3_key: str) -> bytes:
        logger.info(
            "S3 download started",
            extra={"s3_key": s3_key, "bucket": self.bucket},
        )
        try:
            response = self.client.get_object(
                Bucket=self.bucket,
                Key=s3_key,
            )
            file_bytes = response["Body"].read()
        except (BotoCoreError, ClientError):
            logger.exception(
                "S3 download failed",
                extra={"s3_key": s3_key, "bucket": self.bucket},
            )
            raise
        logger.info(
            "S3 download completed",
            extra={"s3_key": s3_key, "bucket": self.bucket},
        )
        return file_bytes
    
    def generate_presigned_get_url(
        self,
        *,
        s3_key: str,
        expires_in: int = 3600,
    ) -> str:
        return self.client.generate_presigned_url(
            ClientMethod="get_object",
            Params={
                "Bucket": self.bucket,
                "Key": s3_key,
            },
            ExpiresIn=expires_in,
        )

