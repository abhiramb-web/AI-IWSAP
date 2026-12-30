import logging

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from database import SessionLocal
from models.db_models import (
    User,
    Scan,
    FindingRecord,
    ModuleResultRecord,
)

logger = logging.getLogger(__name__)


def save_scan_result(result: dict, user_id: int) -> int:
    """
    Save an assessment result, its findings, and module results
    in a single database transaction.

    Assigns a permanent sequential scan number for each user.

    Returns the database ID assigned to the saved scan.
    """

    db: Session = SessionLocal()

    try:
        # 1. Lock the user row to prevent duplicate numbering
        # when the same user starts multiple scans simultaneously.
        db.execute(
            select(User.id)
            .where(User.id == user_id)
            .with_for_update()
        ).scalar_one()

        # 2. Find the highest existing scan number for this user.
        max_number = db.scalar(
            select(func.max(Scan.user_scan_number))
            .where(Scan.user_id == user_id)
        ) or 0

        # 3. Assign the next permanent number.
        next_number = max_number + 1

        scan = Scan(
            user_id=user_id,
            user_scan_number=next_number,
            target_url=result["target_url"],
            status=result["status"],
            score_status=result["score_status"],
            security_score=result["security_score"],
            risk_level=result["risk_level"],
            finding_counts=result["finding_counts"],
            total_findings=result["total_findings"],
            modules_completed=result["modules_completed"],
            modules_failed=result["modules_failed"],
        )

        db.add(scan)
        db.flush()

        # 4. Save findings.
        for finding in result["findings"]:
            db.add(
                FindingRecord(
                    scan_id=scan.id,
                    finding_id=finding["id"],
                    module=finding["module"],
                    title=finding["title"],
                    severity=finding["severity"],
                    description=finding["description"],
                    evidence=finding.get("evidence"),
                    impact=finding.get("impact"),
                    recommendation=finding.get("recommendation"),
                )
            )

        # 5. Save module results.
        for module in result["module_results"]:
            db.add(
                ModuleResultRecord(
                    scan_id=scan.id,
                    module=module["module"],
                    status=module["status"],
                    findings_count=module["findings_count"],
                    error=module.get("error"),
                )
            )

        db.commit()

        logger.info(
            "Saved scan ID %s with user scan number %s for user %s",
            scan.id,
            scan.user_scan_number,
            user_id,
        )

        return scan.id

    except Exception:
        db.rollback()
        logger.exception("Failed to save scan results to PostgreSQL.")
        raise

    finally:
        db.close()