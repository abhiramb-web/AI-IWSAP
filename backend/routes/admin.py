import logging
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from database import get_db
from dependencies.auth import get_admin_user
from models.db_models import Scan, User


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Management"],
)

logger = logging.getLogger(__name__)


class UserStatusUpdate(BaseModel):
    is_active: bool


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "is_active": user.is_active,
        "created_at": user.created_at,
    }


def serialize_assessment(scan: Scan) -> dict:
    return {
        "scan_id": scan.id,
        "target_url": scan.target_url,
        "status": scan.status,
        "score_status": scan.score_status,
        "security_score": scan.security_score,
        "risk_level": scan.risk_level,
        "total_findings": scan.total_findings,
        "modules_completed": scan.modules_completed,
        "modules_failed": scan.modules_failed,
        "created_at": scan.created_at,
        "performed_by_name": (
            scan.user.name if scan.user else "Legacy Scan"
        ),
        "performed_by_email": (
            scan.user.email if scan.user else None
        ),
    }


# ========================================
# ADMIN DASHBOARD
# ========================================

@router.get("/dashboard")
def admin_dashboard(
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    total_users = db.scalar(
        select(func.count()).select_from(User)
    ) or 0

    active_users = db.scalar(
        select(func.count())
        .select_from(User)
        .where(User.is_active.is_(True))
    ) or 0

    inactive_users = total_users - active_users

    total_scans = db.scalar(
        select(func.count()).select_from(Scan)
    ) or 0

    status_rows = db.execute(
        select(
            func.lower(Scan.status),
            func.count(Scan.id),
        ).group_by(func.lower(Scan.status))
    ).all()

    status_distribution = {
        (status or "unknown"): count
        for status, count in status_rows
    }

    completed_scans = status_distribution.get("completed", 0)
    partial_scans = status_distribution.get("partial", 0)
    failed_scans = status_distribution.get("failed", 0)

    scored_scans = db.scalar(
        select(func.count())
        .select_from(Scan)
        .where(
            func.lower(Scan.score_status) == "available",
            Scan.security_score.is_not(None),
        )
    ) or 0

    average_score = db.scalar(
        select(func.avg(Scan.security_score))
        .where(
            func.lower(Scan.score_status) == "available",
            Scan.security_score.is_not(None),
        )
    )

    average_score = (
        round(float(average_score), 2)
        if average_score is not None
        else None
    )

    risk_rows = db.execute(
        select(
            Scan.risk_level,
            func.count(Scan.id),
        ).group_by(Scan.risk_level)
    ).all()

    risk_distribution = {
        (risk or "Unavailable"): count
        for risk, count in risk_rows
    }

    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=29)

    start_datetime = datetime.combine(
        start_date,
        datetime.min.time(),
        tzinfo=timezone.utc,
    )

    activity_rows = db.execute(
        select(
            func.date(Scan.created_at),
            func.count(Scan.id),
        )
        .where(Scan.created_at >= start_datetime)
        .group_by(func.date(Scan.created_at))
        .order_by(func.date(Scan.created_at))
    ).all()

    activity_map = {
        activity_date: count
        for activity_date, count in activity_rows
    }

    daily_activity = []

    for day_offset in range(30):
        activity_date = start_date + timedelta(days=day_offset)

        daily_activity.append({
            "date": activity_date.isoformat(),
            "count": activity_map.get(activity_date, 0),
        })

    recent_scans = db.scalars(
        select(Scan)
        .options(selectinload(Scan.user))
        .order_by(
            Scan.created_at.desc(),
            Scan.id.desc(),
        )
        .limit(10)
    ).all()

    return {
        "users": {
            "total": total_users,
            "active": active_users,
            "inactive": inactive_users,
        },
        "assessments": {
            "total": total_scans,
            "completed": completed_scans,
            "partial": partial_scans,
            "failed": failed_scans,
        },
        "security": {
            "average_score": average_score,
            "scored_assessments": scored_scans,
        },
        "status_distribution": status_distribution,
        "risk_distribution": risk_distribution,
        "daily_activity": daily_activity,
        "recent_activity": [
            serialize_assessment(scan)
            for scan in recent_scans
        ],
    }


# ========================================
# USER MANAGEMENT
# ========================================

@router.get("/users")
def list_users(
    search: str | None = Query(None, max_length=255),
    role: str | None = Query(
        None,
        pattern="^(user|admin)$",
    ),
    status: str | None = Query(
        None,
        pattern="^(active|inactive)$",
    ),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    # Platform-wide statistics
    total_users = db.scalar(
        select(func.count()).select_from(User)
    ) or 0

    active_users = db.scalar(
        select(func.count())
        .select_from(User)
        .where(User.is_active.is_(True))
    ) or 0

    inactive_users = total_users - active_users

    total_admins = db.scalar(
        select(func.count())
        .select_from(User)
        .where(User.role == "admin")
    ) or 0

    # Filtered query
    statement = select(User)

    if search and search.strip():
        keyword = f"%{search.strip()}%"
        statement = statement.where(
            (User.name.ilike(keyword))
            | (User.email.ilike(keyword))
        )

    if role:
        statement = statement.where(User.role == role)

    if status == "active":
        statement = statement.where(
            User.is_active.is_(True)
        )
    elif status == "inactive":
        statement = statement.where(
            User.is_active.is_(False)
        )

    filtered_total = db.scalar(
        select(func.count()).select_from(
            statement.subquery()
        )
    ) or 0

    users = db.scalars(
        statement
        .order_by(User.created_at.desc(), User.id.desc())
        .offset(offset)
        .limit(limit)
    ).all()

    return {
        "items": [
            serialize_user(user)
            for user in users
        ],
        "total": filtered_total,
        "limit": limit,
        "offset": offset,
        "statistics": {
            "total": total_users,
            "active": active_users,
            "inactive": inactive_users,
            "administrators": total_admins,
        },
    }


# ========================================
# ACTIVATE / DEACTIVATE USERS
# ========================================

@router.put("/users/{user_id}/status")
def update_user_status(
    user_id: int,
    data: UserStatusUpdate,
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    try:
        user = db.get(User, user_id)

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found.",
            )

        if user.id == admin.id and not data.is_active:
            raise HTTPException(
                status_code=400,
                detail="You cannot deactivate your own account.",
            )

        if (
            user.role == "admin"
            and user.is_active
            and not data.is_active
        ):
            active_admins = db.scalar(
                select(func.count())
                .select_from(User)
                .where(
                    User.role == "admin",
                    User.is_active.is_(True),
                )
            ) or 0

            if active_admins <= 1:
                raise HTTPException(
                    status_code=400,
                    detail="The last active administrator cannot be deactivated.",
                )

        user.is_active = data.is_active

        db.commit()
        db.refresh(user)

        return {
            "message": "User status updated successfully.",
            "user": serialize_user(user),
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()
        logger.exception(
            "Failed to update status for user ID %s",
            user_id,
        )
        raise HTTPException(
            status_code=500,
            detail="Unable to update user status. Please try again.",
        )



# ========================================
# ASSESSMENT MANAGEMENT
# ========================================

@router.get("/assessments")
def list_all_assessments(
    search: str | None = Query(None, max_length=255),
    risk: str | None = Query(None, max_length=50),
    status: str | None = Query(None, max_length=50),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    admin: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    statement = select(Scan).options(
        selectinload(Scan.user)
    )

    # Search by scan ID, target URL, or user details.
    if search and search.strip():
        keyword = search.strip()
        search_pattern = f"%{keyword}%"

        conditions = [
            Scan.target_url.ilike(search_pattern),
            Scan.user.has(User.name.ilike(search_pattern)),
            Scan.user.has(User.email.ilike(search_pattern)),
        ]

        if keyword.isdigit():
            conditions.append(Scan.id == int(keyword))

        from sqlalchemy import or_

        statement = statement.where(or_(*conditions))

    # Filter by risk level.
    if risk:
        statement = statement.where(
            func.lower(Scan.risk_level) == risk.lower()
        )

    # Filter by assessment status.
    if status:
        statement = statement.where(
            func.lower(Scan.status) == status.lower()
        )

    # Count all matching assessments before pagination.
    total = db.scalar(
        select(func.count()).select_from(
            statement.order_by(None).subquery()
        )
    ) or 0

    scans = db.scalars(
        statement
        .order_by(
            Scan.created_at.desc(),
            Scan.id.desc(),
        )
        .offset(offset)
        .limit(limit)
    ).all()

    return {
        "items": [
            serialize_assessment(scan)
            for scan in scans
        ],
        "total": total,
        "limit": limit,
        "offset": offset,
    }