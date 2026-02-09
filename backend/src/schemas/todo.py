from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from typing import Optional


class TodoCreate(BaseModel):
    """Request schema for creating a todo."""
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Buy groceries",
                "description": "Milk, eggs, bread, and coffee"
            }
        }


class TodoUpdate(BaseModel):
    """Request schema for updating a todo."""
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    is_completed: Optional[bool] = None


class TodoResponse(BaseModel):
    """Response schema for todo data."""
    id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
