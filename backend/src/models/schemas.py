from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


class FeedbackCreate(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    email: Optional[EmailStr] = None


class FeedbackResponse(BaseModel):
    id: str
    message: str
    email: Optional[str] = None
    createdAt: str


class FeedbackListResponse(BaseModel):
    items: List[FeedbackResponse]
    count: int


class GroupAssignment(BaseModel):
    email: EmailStr
    group: str = Field(..., pattern="^feedback-viewer$")


class MessageResponse(BaseModel):
    message: str
