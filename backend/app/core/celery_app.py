import logging
from celery import Celery
from app.core.config import settings
from app.core.logging_config import configure_logging
configure_logging(settings.LOG_LEVEL)
logger = logging.getLogger(__name__)
celery_app = Celery(
    "corn_moisture_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

# What:
#   Tells Celery where task functions live.
# Why:
#   Without this, Celery may start but not find your tasks.

celery_app.autodiscover_tasks(
    [
        "app.tasks.image_tasks",
    ]
)

celery_app.conf.update(
    broker_connection_retry_on_startup=True,
    broker_connection_retry=True,
    broker_connection_max_retries=None,
    broker_transport_options={
        "health_check_interval": 30,
        "socket_keepalive": True,
        "socket_connect_timeout": 10,
        "socket_timeout": 30,
    },
    task_track_started=True,
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
)

logger.info("Celery application configured", extra={"broker": "redis", "backend": "redis"})