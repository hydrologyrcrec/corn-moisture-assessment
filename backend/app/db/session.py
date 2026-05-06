import logging
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from typing import AsyncGenerator
from app.core.config import settings
from app.core.security import build_ssl_context
from sqlalchemy.orm import declarative_base
logger = logging.getLogger(__name__)
ssl_context = build_ssl_context()
try:
    engine = create_async_engine(
        settings.DATABASE_URL,
        echo=False,
        pool_pre_ping=True,
        pool_recycle=1800,
        connect_args={"ssl": ssl_context} if ssl_context else {},
    )
except Exception:
    logger.exception("Database engine creation failed")
    raise

async_session = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

async def get_db():
    async with async_session() as session:
        yield session