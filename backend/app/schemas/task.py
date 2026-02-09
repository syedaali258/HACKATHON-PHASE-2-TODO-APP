"""Pydantic schemas for task request/response validation."""
from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import Optional


class TaskCreate(BaseModel):
    """Schema for creating a new task."""

    title: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="Task title (required)"
    )

    description: Optional[str] = Field(
        None,
        max_length=2000,
        description="Optional task description"
    )

    is_completed: bool = Field(
        default=False,
        description="Initial completion status"
    )

    @validator('title')
    def title_not_empty(cls, v):
        """Ensure title is not just whitespace."""
        if not v.strip():
            raise ValueError('Title cannot be empty or whitespace')
        return v.strip()

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Buy groceries",
                "description": "Milk, eggs, bread",
                "is_completed": False
            }
        }


class TaskUpdate(BaseModel):
    """Schema for updating an existing task."""

    title: Optional[str] = Field(
        None,
        min_length=1,
        max_length=200,
        description="Updated task title"
    )

    description: Optional[str] = Field(
        None,
        max_length=2000,
        description="Updated task description"
    )

    is_completed: Optional[bool] = Field(
        None,
        description="Updated completion status"
    )

    @validator('title')
    def title_not_empty(cls, v):
        """Ensure title is not just whitespace if provided."""
        if v is not None and not v.strip():
            raise ValueError('Title cannot be empty or whitespace')
        return v.strip() if v else v

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Buy groceries and cook dinner",
                "is_completed": True
            }
        }


class TaskResponse(BaseModel):
    """Schema for task responses."""

    id: int
    user_id: str
    title: str
    description: Optional[str]
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True  # Enable ORM model conversion
        json_schema_extra = {
            "example": {
                "id": 1,
                "user_id": "user_123",
                "title": "Buy groceries",
                "description": "Milk, eggs, bread",
                "is_completed": False,
                "created_at": "2026-02-08T10:30:00Z",
                "updated_at": "2026-02-08T10:30:00Z"
            }
        }
