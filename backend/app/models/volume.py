from datetime import datetime, timezone

from sqlalchemy import DateTime, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Volume(Base):
    __tablename__ = "volumes"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    filename: Mapped[str] = mapped_column(String(512), nullable=False)
    object_name: Mapped[str] = mapped_column(String(1024), nullable=False, unique=True)

    dimensions: Mapped[list[int]] = mapped_column(JSONB, nullable=False)
    spacing: Mapped[list[float]] = mapped_column(JSONB, nullable=False)
    origin: Mapped[list[float]] = mapped_column(JSONB, nullable=False)
    direction: Mapped[list[float]] = mapped_column(JSONB, nullable=False)

    scalar_type: Mapped[str] = mapped_column(String(32), nullable=False)
    intensity_min: Mapped[float] = mapped_column(nullable=False)
    intensity_max: Mapped[float] = mapped_column(nullable=False)

    status: Mapped[str] = mapped_column(String(32), default="ready", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
