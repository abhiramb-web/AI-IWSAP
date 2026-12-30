import logging
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from database import get_db
from models.db_models import Scan, User
from dependencies.auth import get_current_user

from services.ai_service import (
    AIServiceError,
    AIServiceTimeoutError,
    generate_ai_chat_response,
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/ai",
    tags=["AI Security Assistant"],
)


# -----------------------------------------
# REQUEST SCHEMAS
# -----------------------------------------

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)

    conversation_history: list[ChatMessage] = Field(
        default_factory=list,
        max_length=10,
    )

    scan_id: int | None = Field(
        default=None,
        gt=0,
    )


# -----------------------------------------
# AI CHAT ENDPOINT
# -----------------------------------------

@router.post("/chat")
def chat_with_ai(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        message = request.message.strip()

        if not message:
            raise HTTPException(
                status_code=422,
                detail="Message cannot be empty.",
            )

        scan_context = None

        # ---------------------------------
        # LOAD OPTIONAL WEBSITE SCAN
        # ---------------------------------

        if request.scan_id is not None:

            statement = (
                select(Scan)
                .options(
                    selectinload(Scan.findings),
                    selectinload(Scan.module_results),
                )
                .where(Scan.id == request.scan_id)
            )

            # Normal users can access only their own scans.
            # Admin users can access any scan.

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

            scan_context = {
                "scan_id": scan.id,
                "target_url": scan.target_url,
                "status": scan.status,
                "security_score": scan.security_score,
                "risk_level": scan.risk_level,
                "finding_counts": scan.finding_counts,
                "total_findings": scan.total_findings,

                "findings": [
                    {
                        "title": finding.title,
                        "severity": finding.severity,
                        "description": finding.description,
                        "impact": finding.impact,
                        "recommendation": finding.recommendation,
                    }
                    for finding in scan.findings[:15]
                ],

                "module_results": [
                    {
                        "module": module.module,
                        "status": module.status,
                        "error": module.error,
                    }
                    for module in scan.module_results
                ],
            }

        # ---------------------------------
        # PREPARE CONVERSATION HISTORY
        # ---------------------------------

        history = [
            item.model_dump()
            for item in request.conversation_history
        ]

        # ---------------------------------
        # GENERATE AI RESPONSE
        # ---------------------------------

        answer = generate_ai_chat_response(
            message=message,
            conversation_history=history,
            scan_context=scan_context,
        )

        return {
            "success": True,
            "model": "Qwen 3 (Ollama)",
            "scan_id": request.scan_id,
            "answer": answer,
        }

    except HTTPException:
        raise

    except AIServiceTimeoutError:
        logger.warning("AI Security Assistant request timed out.")
        raise HTTPException(
            status_code=504,
            detail="AI assistant timed out. Please try again.",
        )

    except AIServiceError:
        logger.exception("AI Security Assistant service failed.")

        raise HTTPException(
            status_code=503,
            detail="AI assistant is currently unavailable. Please try again.",
        )

    except Exception:
        logger.exception("AI chat endpoint failed.")

        raise HTTPException(
            status_code=500,
            detail="Could not process your message.",
        )
