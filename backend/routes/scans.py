import logging
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from database import get_db
from models.db_models import Scan, User
from dependencies.auth import get_current_user

from services.assessment import run_assessment
from services.scan_storage import save_scan_result
from services.pdf_generator import generate_scan_pdf
from utils.url_validator import validate_url


router = APIRouter(
    prefix="/api/scans",
    tags=["Scans"],
)

logger = logging.getLogger(__name__)


# ============================================================
# Request Models
# ============================================================

class ScanRequest(BaseModel):
    target_url: str = Field(
        ...,
        min_length=1,
        max_length=2048,
        description="Public HTTP or HTTPS URL authorized for assessment.",
    )


# ============================================================
# Serialization Helpers
# ============================================================

def scan_to_history_item(
    scan: Scan,
    include_user: bool = False,
) -> dict:
    item = {
        "scan_id": scan.id,
        "display_scan_number": (
        scan.id if include_user else scan.user_scan_number
        ),
        "target_url": scan.target_url,
        "status": scan.status,
        "score_status": scan.score_status,
        "security_score": scan.security_score,
        "risk_level": scan.risk_level,
        "total_findings": scan.total_findings,
        "modules_completed": scan.modules_completed,
        "modules_failed": scan.modules_failed,
        "created_at": scan.created_at,
    }

    # Show user information only to administrators.
    if include_user:
        item["performed_by_name"] = (
            scan.user.name if scan.user else "Legacy Scan"
        )

        item["performed_by_email"] = (
            scan.user.email if scan.user else None
        )

    return item


def scan_to_details(
    scan: Scan,
    include_user: bool = False,
) -> dict:
    return {
        **scan_to_history_item(
            scan,
            include_user=include_user,
        ),
        "finding_counts": scan.finding_counts,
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


def get_scan_query(
    scan_id: int,
    current_user: User,
):
    statement = (
        select(Scan)
        .options(
            selectinload(Scan.findings),
            selectinload(Scan.module_results),
            selectinload(Scan.user),
        )
        .where(Scan.id == scan_id)
    )

    # Admin can access every scan.
    # Normal users can access only their own scans.
    if current_user.role != "admin":
        statement = statement.where(
            Scan.user_id == current_user.id
        )

    return statement


def normalize_finding_key(finding) -> tuple[str, str]:
    """
    Create a comparison key using module and normalized title.

    Finding IDs are not used as the primary comparison key because
    some modules generate IDs dynamically.
    """

    normalized_module = finding.module.strip().casefold()

    normalized_title = " ".join(
        finding.title.strip().casefold().split()
    )

    return normalized_module, normalized_title


def serialize_comparison_finding(finding) -> dict:
    return {
        "id": finding.finding_id,
        "module": finding.module,
        "title": finding.title,
        "severity": finding.severity,
    }


# ============================================================
# Create a New Scan
# POST /api/scans
# ============================================================

@router.post("")
def create_scan(
    data: ScanRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    target_url = data.target_url.strip()

    if not target_url:
        raise HTTPException(
            status_code=400,
            detail="Target URL cannot be empty.",
        )

    if not validate_url(target_url):
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid target URL. Enter a valid public "
                "HTTP or HTTPS URL."
            ),
        )

    try:
        result = run_assessment(target_url)

        scan_id = save_scan_result(
            result,
            user_id=current_user.id,
        )

        saved_scan = db.get(Scan, scan_id)

        if saved_scan is None:
            raise HTTPException(
                status_code=500,
                detail="Assessment was saved but could not be retrieved.",
            )

        display_scan_number = (
            saved_scan.id
            if current_user.role == "admin"
            else saved_scan.user_scan_number
        )

        return {
            **result,
            "scan_id": scan_id,
            "display_scan_number": display_scan_number,
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Assessment failed for user ID %s",
            current_user.id,
        )

        raise HTTPException(
            status_code=500,
            detail="Assessment failed. Please try again.",
        )


# ============================================================
# Retrieve Scan History
# GET /api/scans
# ============================================================

@router.get("")
def list_scans(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        statement = select(Scan).options(
            selectinload(Scan.user)
        )

        # Normal users see only their own assessments.
        # Admin sees all assessments, including legacy scans.
        if current_user.role != "admin":
            statement = statement.where(
                Scan.user_id == current_user.id
            )

        count_statement = (
            select(func.count())
            .select_from(statement.subquery())
        )

        total = db.scalar(count_statement) or 0

        scans_statement = (
            statement
            .order_by(
                Scan.created_at.desc(),
                Scan.id.desc(),
            )
            .offset(offset)
            .limit(limit)
        )

        scans = db.scalars(scans_statement).all()

        return {
            "items": [
                scan_to_history_item(
                    scan,
                    include_user=(
                        current_user.role == "admin"
                    ),
                )
                for scan in scans
            ],
            "total": total,
            "limit": limit,
            "offset": offset,
        }

    except Exception:
        logger.exception(
            "Failed to retrieve assessment history."
        )

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve assessment history.",
        )


# ============================================================
# Compare Two Assessments
# GET /api/scans/compare
# ============================================================

@router.get("/compare")
def compare_scans(
    baseline_scan_id: int = Query(..., ge=1),
    current_scan_id: int = Query(..., ge=1),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Compare two assessments of the same website.

    Normal users can compare only their own assessments.
    Admins can compare assessments belonging to any user.
    """

    if baseline_scan_id == current_scan_id:
        raise HTTPException(
            status_code=400,
            detail="Please select two different assessments.",
        )

    try:
        baseline_statement = get_scan_query(
            baseline_scan_id,
            current_user,
        )

        current_statement = get_scan_query(
            current_scan_id,
            current_user,
        )

        baseline = db.scalars(
            baseline_statement
        ).first()

        current = db.scalars(
            current_statement
        ).first()

        if baseline is None or current is None:
            raise HTTPException(
                status_code=404,
                detail="One or both assessments were not found.",
            )

        # Ensure both assessments belong to the same hostname.
        baseline_host = urlsplit(
            baseline.target_url
        ).hostname

        current_host = urlsplit(
            current.target_url
        ).hostname

        if (
            not baseline_host
            or not current_host
            or baseline_host.casefold()
            != current_host.casefold()
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    "Assessments must belong to "
                    "the same website."
                ),
            )

        # ----------------------------------------------------
        # Determine modules successfully assessed in both scans
        # ----------------------------------------------------

        baseline_modules = {
            module.module: module.status
            for module in baseline.module_results
        }

        current_modules = {
            module.module: module.status
            for module in current.module_results
        }

        all_modules = (
            set(baseline_modules)
            | set(current_modules)
        )

        comparable_modules = {
            module
            for module in all_modules
            if baseline_modules.get(module) == "completed"
            and current_modules.get(module) == "completed"
        }

        unavailable_modules = sorted(
            all_modules - comparable_modules
        )

        # ----------------------------------------------------
        # Collect findings from comparable modules only
        # ----------------------------------------------------

        baseline_findings = {}

        for finding in baseline.findings:
            if finding.module not in comparable_modules:
                continue

            key = normalize_finding_key(finding)

            baseline_findings[key] = finding

        current_findings = {}

        for finding in current.findings:
            if finding.module not in comparable_modules:
                continue

            key = normalize_finding_key(finding)

            current_findings[key] = finding

        # ----------------------------------------------------
        # Compare findings
        # ----------------------------------------------------

        new_findings = []
        resolved_findings = []
        unchanged_findings = []
        severity_changes = []

        # Findings present in the newer assessment.
        for key, finding in current_findings.items():

            old_finding = baseline_findings.get(key)

            if old_finding is None:

                new_findings.append(
                    serialize_comparison_finding(
                        finding
                    )
                )

            else:

                unchanged_findings.append(
                    serialize_comparison_finding(
                        finding
                    )
                )

                if (
                    old_finding.severity
                    != finding.severity
                ):
                    severity_changes.append({
                        "module": finding.module,
                        "title": finding.title,
                        "old_severity": old_finding.severity,
                        "new_severity": finding.severity,
                    })

        # Findings absent from the newer assessment.
        for key, finding in baseline_findings.items():

            if key not in current_findings:

                resolved_findings.append(
                    serialize_comparison_finding(
                        finding
                    )
                )

        # ----------------------------------------------------
        # Compare security scores
        # ----------------------------------------------------

        score_change = None

        if (
            baseline.security_score is not None
            and current.security_score is not None
        ):
            score_change = (
                current.security_score
                - baseline.security_score
            )

        if score_change is None:
            score_result = "unavailable"

        elif score_change > 0:
            score_result = "improved"

        elif score_change < 0:
            score_result = "declined"

        else:
            score_result = "unchanged"

        # ----------------------------------------------------
        # Return comparison result
        # ----------------------------------------------------

        return {
            "baseline": {
                "scan_id": baseline.id,
                "display_scan_number": (baseline.id
                    if current_user.role == "admin"
                     else baseline.user_scan_number
                 ),
                "target_url": baseline.target_url,
                "created_at": baseline.created_at,
                "security_score": baseline.security_score,
                "risk_level": baseline.risk_level,
                "score_status": baseline.score_status,
                "finding_counts": baseline.finding_counts,
                "total_findings": baseline.total_findings,
            },
            "current": {
                "scan_id": current.id,
                "display_scan_number": (
                 current.id
                 if current_user.role == "admin"
                 else current.user_scan_number
                ),
                "target_url": current.target_url,
                "created_at": current.created_at,
                "security_score": current.security_score,
                "risk_level": current.risk_level,
                "score_status": current.score_status,
                "finding_counts": current.finding_counts,
                "total_findings": current.total_findings,
            },
            "score_change": score_change,
            "score_result": score_result,
            "new_findings": new_findings,
            "resolved_findings": resolved_findings,
            "unchanged_findings": unchanged_findings,
            "severity_changes": severity_changes,
            "unavailable_modules": unavailable_modules,
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Failed to compare assessments."
        )

        raise HTTPException(
            status_code=500,
            detail="Could not compare the assessments.",
        )


# ============================================================
# Download Scan PDF Report
# GET /api/scans/{scan_id}/report
# ============================================================

@router.get("/{scan_id}/report")
def download_scan_report(
    scan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        statement = get_scan_query(
            scan_id,
            current_user,
        )

        scan = db.scalars(
            statement
        ).first()

        if scan is None:
            raise HTTPException(
                status_code=404,
                detail="Assessment not found.",
            )

        scan_data = scan_to_details(scan,
            include_user=current_user.role == "admin",
            )

        pdf_bytes = generate_scan_pdf(
            scan_data
        )

        return StreamingResponse(
            iter([pdf_bytes]),
            media_type="application/pdf",
            headers={
                "Content-Disposition": (
                    f'attachment; filename="'
                    f'AI-IWSAP-Scan-{scan_data.get("display_scan_number") or scan.id}.pdf'
                )
            },
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Failed to generate PDF report for scan %s",
            scan_id,
        )

        raise HTTPException(
            status_code=500,
            detail="Could not generate the PDF report.",
        )


# ============================================================
# Retrieve One Saved Scan
# GET /api/scans/{scan_id}
# ============================================================

@router.get("/{scan_id}")
def get_scan(
    scan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        statement = get_scan_query(
            scan_id,
            current_user,
        )

        scan = db.scalars(
            statement
        ).first()

        if scan is None:
            raise HTTPException(
                status_code=404,
                detail="Assessment not found.",
            )

        return scan_to_details(
            scan,
            include_user=(current_user.role == "admin"),
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Failed to retrieve assessment %s",
            scan_id,
        )

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve the assessment.",
        )
