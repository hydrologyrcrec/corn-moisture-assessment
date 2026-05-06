from celery import Celery

from app.core.config import settings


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
    task_track_started=True,
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
)