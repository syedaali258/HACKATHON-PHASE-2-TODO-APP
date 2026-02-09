from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
from uuid import UUID
from typing import Optional
from ..database import get_session
from ..models.todo import Todo
from ..schemas.todo import TodoCreate, TodoUpdate, TodoResponse
from ..middleware.auth_middleware import get_current_user


router = APIRouter()


@router.get("", response_model=dict)
async def list_todos(
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user_id: UUID = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    """List all todos for the authenticated user."""
    query = select(Todo).where(Todo.user_id == current_user_id)

    if status_filter == "completed":
        query = query.where(Todo.is_completed == True)
    elif status_filter == "pending":
        query = query.where(Todo.is_completed == False)

    result = await session.execute(query.order_by(Todo.created_at.desc()))
    todos = result.scalars().all()

    return {
        "todos": [TodoResponse.model_validate(todo) for todo in todos],
        "count": len(todos)
    }


@router.post("", response_model=TodoResponse, status_code=status.HTTP_201_CREATED)
async def create_todo(
    todo_data: TodoCreate,
    current_user_id: UUID = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    """Create a new todo for the authenticated user."""
    if not todo_data.title.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Title cannot be empty or only whitespace"
        )

    new_todo = Todo(
        user_id=current_user_id,
        title=todo_data.title.strip(),
        description=todo_data.description.strip() if todo_data.description else None
    )

    session.add(new_todo)
    await session.commit()
    await session.refresh(new_todo)

    return TodoResponse.model_validate(new_todo)


@router.patch("/{todo_id}/toggle", response_model=TodoResponse)
async def toggle_todo(
    todo_id: UUID,
    current_user_id: UUID = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    """Toggle todo completion status."""
    result = await session.execute(
        select(Todo).where(Todo.id == todo_id, Todo.user_id == current_user_id)
    )
    todo = result.scalar_one_or_none()

    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )

    todo.is_completed = not todo.is_completed
    todo.updated_at = datetime.utcnow()

    session.add(todo)
    await session.commit()
    await session.refresh(todo)

    return TodoResponse.model_validate(todo)


@router.put("/{todo_id}", response_model=TodoResponse)
async def update_todo(
    todo_id: UUID,
    todo_data: TodoUpdate,
    current_user_id: UUID = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    """Update a todo."""
    result = await session.execute(
        select(Todo).where(Todo.id == todo_id, Todo.user_id == current_user_id)
    )
    todo = result.scalar_one_or_none()

    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )

    if todo_data.title is not None:
        if not todo_data.title.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Title cannot be empty"
            )
        todo.title = todo_data.title.strip()

    if todo_data.description is not None:
        todo.description = todo_data.description.strip() if todo_data.description else None

    if todo_data.is_completed is not None:
        todo.is_completed = todo_data.is_completed

    todo.updated_at = datetime.utcnow()

    session.add(todo)
    await session.commit()
    await session.refresh(todo)

    return TodoResponse.model_validate(todo)


@router.delete("/{todo_id}")
async def delete_todo(
    todo_id: UUID,
    current_user_id: UUID = Depends(get_current_user),
    session: AsyncSession = Depends(get_session)
):
    """Delete a todo."""
    result = await session.execute(
        select(Todo).where(Todo.id == todo_id, Todo.user_id == current_user_id)
    )
    todo = result.scalar_one_or_none()

    if not todo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Todo not found"
        )

    await session.delete(todo)
    await session.commit()

    return {"message": "Todo deleted successfully"}
