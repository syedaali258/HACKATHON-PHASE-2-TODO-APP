"""Task SQLModel entity for database persistence."""
from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class Task(SQLModel, table=True):
    """
    Task entity with user ownership for data isolation.

    Each task is owned by exactly one user and can only be accessed,
    modified, or deleted by that user.
    """

    __tablename__ = "tasks"

    # Primary key
    id: Optional[int] = Field(default=None, primary_key=True)

    # User ownership (foreign key to users table)
    user_id: str = Field(
        nullable=False,
        index=True,
        description="ID of the user who owns this task"
    )

    # Task content
    title: str = Field(
        max_length=200,
        nullable=False,
        description="Task title (required)"
    )

    description: Optional[str] = Field(
        default=None,
        max_length=2000,
        description="Optional task description"
    )

    # Task state
    is_completed: bool = Field(
        default=False,
        nullable=False,
        description="Whether the task is completed"
    )

    # Timestamps
    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        nullable=False,
        description="When the task was created"
    )

    updated_at: datetime = Field(
        default_factory=datetime.utcnow,
        nullable=False,
        description="When the task was last updated"
    )
