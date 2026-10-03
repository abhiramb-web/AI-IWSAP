from fastapi import APIRouter, HTTPException

from models.finding import Finding
from services.assessment import run_assessment
from utils.url_validator import validate_url

router = APIRouter(prefix="/api/scans", tags=["Scans"])


@router.post("")
def create_scan(data: dict):
    target_url = data.get("target_url")

    if not target_url:
        raise HTTPException(
            status_code=400,
            detail="target_url is required"
        )

    try:
        validate_url(target_url)
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    return run_assessment(target_url)