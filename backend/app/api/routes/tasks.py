"""Task CRUD API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.api.deps import get_current_user
from app.database import get_db


router = APIRouter()


@router.get("/tasks", response_model=List[TaskResponse])
async def list_tasks(
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List all tasks for the authenticated user.

    This endpoint retrieves all tasks owned by the authenticated user.
    Tasks are filtered by user_id extracted from JWT token to ensure
    complete data isolation.

    Args:
        user_id: User ID from JWT token (injected by get_current_user)
        db: Database session (injected by get_db)

    Returns:
        List[TaskResponse]: List of tasks owned by the user

    Raises:
        HTTPException: 401 if authentication fails
        HTTPException: 500 if database error occurs
    """
    try:
        # Query tasks with user_id filter for data isolation
        result = await db.execute(
            select(Task).where(Task.user_id == user_id)
        )
        tasks = result.scalars().all()
        return tasks
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )


@router.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_data: TaskCreate,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new task for the authenticated user.

    This endpoint creates a new task and automatically associates it with
    the authenticated user. The user_id is extracted from the JWT token,
    not from the request body, to prevent user impersonation.

    Args:
        task_data: Task creation data (title, description, is_completed)
        user_id: User ID from JWT token (injected by get_current_user)
        db: Database session (injected by get_db)

    Returns:
        TaskResponse: Created task with generated ID

    Raises:
        HTTPException: 401 if authentication fails
        HTTPException: 422 if validation fails (handled by Pydantic)
        HTTPException: 500 if database error occurs
    """
    try:
        # Create new task with user_id auto-assigned from JWT
        new_task = Task(
            user_id=user_id,
            title=task_data.title,
            description=task_data.description,
            is_completed=task_data.is_completed
        )

        # Add to database session
        db.add(new_task)

        # Commit transaction to persist task
        await db.commit()

        # Refresh to get generated id and timestamps
        await db.refresh(new_task)

        return new_task
    except Exception as e:
        # Rollback on error
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )


@router.get("/tasks/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: int,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get a single task by ID for the authenticated user.

    This endpoint retrieves a specific task by ID with ownership verification.
    Returns 404 if the task doesn't exist OR if the user doesn't own it,
    to prevent information leakage about other users' tasks.

    Args:
        task_id: Task ID from path parameter
        user_id: User ID from JWT token (injected by get_current_user)
        db: Database session (injected by get_db)

    Returns:
        TaskResponse: Task details with all fields

    Raises:
        HTTPException: 401 if authentication fails
        HTTPException: 404 if task not found or user doesn't own it
        HTTPException: 422 if task_id is invalid format
    """
    try:
        # Query task with ownership verification
        result = await db.execute(
            select(Task).where(
                Task.id == task_id,
                Task.user_id == user_id
            )
        )
        task = result.scalar_one_or_none()

        # Return 404 if not found OR user doesn't own it
        # (prevents enumeration of other users' task IDs)
        if task is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )

        return task
    except HTTPException:
        # Re-raise HTTP exceptions (404)
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )


@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    task_data: TaskUpdate,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update an existing task for the authenticated user.

    This endpoint updates a task with partial update support - only fields
    provided in the request body are updated. The updated_at timestamp is
    automatically refreshed. Returns 404 if task doesn't exist or user
    doesn't own it.

    Args:
        task_id: Task ID from path parameter
        task_data: Task update data (all fields optional)
        user_id: User ID from JWT token (injected by get_current_user)
        db: Database session (injected by get_db)

    Returns:
        TaskResponse: Updated task with all fields

    Raises:
        HTTPException: 401 if authentication fails
        HTTPException: 404 if task not found or user doesn't own it
        HTTPException: 422 if validation fails
        HTTPException: 500 if database error occurs
    """
    try:
        # Query task with ownership verification
        result = await db.execute(
            select(Task).where(
                Task.id == task_id,
                Task.user_id == user_id
            )
        )
        task = result.scalar_one_or_none()

        # Return 404 if not found OR user doesn't own it
        if task is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )

        # Partial update: only update fields that are provided
        update_data = task_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(task, field, value)

        # Update the updated_at timestamp
        from datetime import datetime
        task.updated_at = datetime.utcnow()

        # Commit changes
        await db.commit()

        # Refresh to get updated values
        await db.refresh(task)

        return task
    except HTTPException:
        # Re-raise HTTP exceptions (404)
        raise
    except Exception as e:
        # Rollback on error
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    user_id: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete a task for the authenticated user.

    This endpoint permanently deletes a task from the database.
    Returns 404 if task doesn't exist or user doesn't own it.
    Returns 204 No Content on successful deletion.

    Args:
        task_id: Task ID from path parameter
        user_id: User ID from JWT token (injected by get_current_user)
        db: Database session (injected by get_db)

    Returns:
        None (204 No Content)

    Raises:
        HTTPException: 401 if authentication fails
        HTTPException: 404 if task not found or user doesn't own it
        HTTPException: 500 if database error occurs
    """
    try:
        # Query task with ownership verification
        result = await db.execute(
            select(Task).where(
                Task.id == task_id,
                Task.user_id == user_id
            )
        )
        task = result.scalar_one_or_none()

        # Return 404 if not found OR user doesn't own it
        if task is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )

        # Delete the task
        await db.delete(task)

        # Commit the deletion
        await db.commit()

        # Return 204 No Content (no response body)
        return None
    except HTTPException:
        # Re-raise HTTP exceptions (404)
        raise
    except Exception as e:
        # Rollback on error
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )



