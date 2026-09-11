import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.images import router as images_router
from app.api.predictions import router as predictions_router
from app.api.registration import router as devices_router
from app.core.config import settings
from app.core.logging_config import configure_logging
from app.db.init_db import init_db
from app.api.wakeup import router as wakeup_router

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging(settings.LOG_LEVEL)
    logger.info("Application startup initiated", extra={"app_name": settings.APP_NAME})
    await init_db()
    logger.info("Application startup completed", extra={"app_name": settings.APP_NAME})
    try:
        yield
    finally:
        logger.info("Application shutdown completed", extra={"app_name": settings.APP_NAME})

app = FastAPI(
    title=settings.APP_NAME,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(devices_router, prefix=settings.API_PREFIX)
app.include_router(images_router, prefix=settings.API_PREFIX)
app.include_router(predictions_router, prefix=settings.API_PREFIX)
app.include_router(wakeup_router, prefix=settings.API_PREFIX)