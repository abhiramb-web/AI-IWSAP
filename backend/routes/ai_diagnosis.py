import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from database import get_db
from models.db_models import Scan, User
from dependencies.auth import get_current_user

from services.ai_service import AIServiceError, generate_ai_diagnosis
from services.report_builder import build_security_report


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/ai",
    tags=["AI Diagnosis"],
)


@router.post("/diagnosis/{scan_id}")
def create_ai_diagnosis(
    scan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        # ==========================================
        # FETCH SCAN AND RELATED DATA
        # ==========================================

        statement = (
            select(Scan)
            .options(
                selectinload(Scan.findings),
                selectinload(Scan.module_results),
            )
            .where(Scan.id == scan_id)
        )

        # Normal users can diagnose only their own scans.
        # Admin users can diagnose any scan.
        if current_user.role != "admin":
            statement = statement.where(
                Scan.user_id == current_user.id
            )

        scan = db.scalars(statement).first()

        if scan is None:
            raise HTTPException(
                status_code=404,
                detail="Assessment not found.",
            )

        # ==========================================
        # PREPARE SCAN DATA
        # ==========================================

        scan_data = {
            "scan_id": scan.id,
            "target_url": scan.target_url,
            "status": scan.status,
            "score_status": scan.score_status,
            "security_score": scan.security_score,
            "risk_level": scan.risk_level,
            "finding_counts": scan.finding_counts,
            "total_findings": scan.total_findings,
            "modules_completed": scan.modules_completed,
            "modules_failed": scan.modules_failed,
            "created_at": scan.created_at,

            "findings": [
                {
                    "id": finding.finding_id,
                    "module": finding.module,
                    "title": finding.title,
                    "severity": finding.severity,
                    "description": finding.description,
                    "evidence": finding.evidence,
                    "impact": finding.impact,
                    "recommendation": finding.recommendation,
                }
                for finding in scan.findings
            ],

            "module_results": [
                {
                    "module": module.module,
                    "status": module.status,
                    "findings_count": module.findings_count,
                    "error": module.error,
                }
                for module in scan.module_results
            ],
        }

        # ==========================================
        # GENERATE AI DIAGNOSIS
        # ==========================================

        try:
            diagnosis = generate_ai_diagnosis(scan_data)
            model = "Qwen 3 (Ollama)"

        except AIServiceError as error:
            logger.warning(
                "AI diagnosis failed for scan %s; using fallback: %s",
                scan_id,
                error,
            )

            diagnosis = build_security_report(scan_data)
            model = "Python Report Builder (Fallback)"

        # ==========================================
        # API RESPONSE
        # ==========================================

        return {
            "scan_id": scan.id,
            "model": model,
            "diagnosis": diagnosis,
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Failed to generate diagnosis for scan %s",
            scan_id,
        )

        raise HTTPException(
            status_code=500,
            detail="Could not generate the AI diagnosis.",
        )
