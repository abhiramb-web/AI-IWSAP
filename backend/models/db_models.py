from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    name: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )

    hashed_password: Mapped[str] = mapped_column(
        String(255), nullable=False
    )

    role: Mapped[str] = mapped_column(
        String(20),
        default="user",
        server_default=text("'user'"),
        nullable=False,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    scans: Mapped[list["Scan"]] = relationship(
        back_populates="user"
    )


class Scan(Base):
    __tablename__ = "scans"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "user_scan_number",
            name="uq_scans_user_scan_number",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    user_scan_number: Mapped[int | None] = mapped_column(
        Integer, nullable=True
    )

    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    target_url: Mapped[str] = mapped_column(
        String(2048), nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(30), nullable=False
    )

    score_status: Mapped[str] = mapped_column(
        String(40), nullable=False
    )

    security_score: Mapped[int | None] = mapped_column(
        Integer, nullable=True
    )

    risk_level: Mapped[str | None] = mapped_column(
        String(30), nullable=True
    )

    finding_counts: Mapped[dict] = mapped_column(
        JSON, nullable=False
    )

    total_findings: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    modules_completed: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    modules_failed: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user: Mapped["User | None"] = relationship(
        back_populates="scans"
    )

    findings: Mapped[list["FindingRecord"]] = relationship(
        back_populates="scan",
        cascade="all, delete-orphan",
    )

    module_results: Mapped[list["ModuleResultRecord"]] = relationship(
        back_populates="scan",
        cascade="all, delete-orphan",
    )


class FindingRecord(Base):
    __tablename__ = "findings"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    scan_id: Mapped[int] = mapped_column(
        ForeignKey("scans.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    finding_id: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    module: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    title: Mapped[str] = mapped_column(
        String(300), nullable=False
    )

    severity: Mapped[str] = mapped_column(
        String(30), nullable=False
    )

    description: Mapped[str] = mapped_column(
        Text, nullable=False
    )

    evidence: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    impact: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    recommendation: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    scan: Mapped["Scan"] = relationship(
        back_populates="findings"
    )


class ModuleResultRecord(Base):
    __tablename__ = "module_results"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    scan_id: Mapped[int] = mapped_column(
        ForeignKey("scans.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    module: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(30), nullable=False
    )

    findings_count: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    error: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    scan: Mapped["Scan"] = relationship(
        back_populates="module_results"
    )


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    email: Mapped[str] = mapped_column(
        String(254),
        nullable=False,
    )

    subject: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'new'"),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
    )