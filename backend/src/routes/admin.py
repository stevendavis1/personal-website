from fastapi import APIRouter, Depends, HTTPException

from src.middleware.auth import require_group
from src.models.schemas import GroupAssignment, MessageResponse
from src.services.cognito import CognitoService

router = APIRouter(prefix="/api/admin")


def get_cognito_service() -> CognitoService:
    return CognitoService()


@router.post("/groups/assign", response_model=MessageResponse)
def assign_group(
    body: GroupAssignment,
    user: dict = require_group("admin"),
    service: CognitoService = Depends(get_cognito_service),
):
    try:
        service.add_user_to_group(email=body.email, group=body.group)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return MessageResponse(
        message=f"User {body.email} added to group {body.group}"
    )


@router.post("/groups/remove", response_model=MessageResponse)
def remove_group(
    body: GroupAssignment,
    user: dict = require_group("admin"),
    service: CognitoService = Depends(get_cognito_service),
):
    try:
        service.remove_user_from_group(email=body.email, group=body.group)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return MessageResponse(
        message=f"User {body.email} removed from group {body.group}"
    )
