import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from dependencies.auth import get_current_user
from models.db_models import ContactMessage, User
from schemas.contact import ContactMessageCreate


router = APIRouter(
    prefix="/api/contact",
    tags=["Contact"],
)

logger = logging.getLogger(__name__)


@router.post("/", status_code=status.HTTP_201_CREATED)
def submit_contact_message(
    payload: ContactMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        contact_message = ContactMessage(
            user_id=current_user.id,
            name=payload.name.strip(),
            email=str(payload.email),
            subject=payload.subject.strip(),
            message=payload.message.strip(),
        )

        db.add(contact_message)
        db.commit()
        db.refresh(contact_message)

        return {
            "success": True,
            "message": "Your feedback has been submitted successfully.",
            "contact_id": contact_message.id,
        }

    except Exception:
        db.rollback()
        logger.exception("Failed to save contact message.")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to submit your feedback. Please try again.",
        )