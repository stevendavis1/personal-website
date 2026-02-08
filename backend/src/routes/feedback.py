import logging

from fastapi import APIRouter, Depends

from src.middleware.auth import get_current_user, require_group

logger = logging.getLogger(__name__)
from src.models.schemas import (
    FeedbackCreate,
    FeedbackListResponse,
    FeedbackResponse,
)
from src.services.dynamodb import FeedbackService

router = APIRouter(prefix="/api")


def get_feedback_service() -> FeedbackService:
    return FeedbackService()


@router.post("/feedback", response_model=FeedbackResponse, status_code=201)
def create_feedback(
    body: FeedbackCreate,
    service: FeedbackService = Depends(get_feedback_service),
):
    item = service.create_feedback(
        message=body.message, email=body.email
    )
    return item


@router.get("/feedback", response_model=FeedbackListResponse)
def list_feedback(
    user: dict = require_group("feedback-viewer"),
    service: FeedbackService = Depends(get_feedback_service),
):
    logger.info("Listing feedback for user=%s", user.get("email"))
    try:
        items = service.list_feedback()
        logger.info("Retrieved %d feedback items", len(items))
        return FeedbackListResponse(items=items, count=len(items))
    except Exception as e:
        logger.error("Failed to list feedback: %s", e, exc_info=True)
        raise
