# Data Model: Modern Todo Web Application

**Feature**: Modern Todo Web Application
**Branch**: `001-modern-todo-webapp`
**Date**: 2026-02-09
**Status**: Design Phase

## Overview

This document defines the data entities, their attributes, relationships, and validation rules for the Modern Todo Web Application. The data model supports multi-user isolation with strict ownership enforcement at the database level.

## Entity Relationship Diagram

```
┌─────────────────┐
│      User       │
├─────────────────┤
│ id (PK)         │
│ email (UNIQUE)  │
│ hashed_password │
│ created_at      │
└────────┬────────┘
         │
         │ 1:N
         │
         ▼
┌─────────────────┐
│      Todo       │
├─────────────────┤
│ id (PK)         │
│ user_id (FK)    │◄─── Foreign Key to User.id
│ title           │
│ description     │
│ is_completed    │
│ created_at      │
│ updated_at      │
└─────────────────┘
```

## Entities

### User

Represents an authenticated user account in the system. Each user has a unique email address and owns a personal collection of todos.

**Table Name**: `users`

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL, DEFAULT uuid_generate_v4() | Unique identifier for the user |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | User's email address (used for authentication) |
| `hashed_password` | VARCHAR(255) | NOT NULL | Bcrypt-hashed password (never store plain text) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Account creation timestamp |

**Indexes**:
- Primary key index on `id` (automatic)
- Unique index on `email` (for fast lookup during authentication)

**Validation Rules**:
- `email`: Must be valid email format (RFC 5322 compliant)
- `email`: Must be unique across all users
- `hashed_password`: Must be bcrypt hash (60 characters)
- `created_at`: Automatically set on creation, immutable

**Business Rules**:
- Email addresses are case-insensitive (normalize to lowercase before storage)
- Passwords must be hashed with bcrypt (12 rounds) before storage
- User accounts cannot be deleted (soft delete if needed in future)
- Email cannot be changed after account creation (for this version)

**SQLModel Definition** (Python):
```python
from sqlmodel import SQLModel, Field
from datetime import datetime
from uuid import UUID, uuid4
from typing import Optional

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True, index=True, max_length=255)
    hashed_password: str = Field(max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

---

### Todo

Represents a task or item to be completed by a user. Each todo belongs to exactly one user and includes title, optional description, and completion status.

**Table Name**: `todos`

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL, DEFAULT uuid_generate_v4() | Unique identifier for the todo |
| `user_id` | UUID | FOREIGN KEY (users.id), NOT NULL, INDEX | Owner of this todo |
| `title` | VARCHAR(200) | NOT NULL | Todo title (required) |
| `description` | TEXT | NULLABLE | Optional detailed description |
| `is_completed` | BOOLEAN | NOT NULL, DEFAULT FALSE | Completion status |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Todo creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP, ON UPDATE CURRENT_TIMESTAMP | Last modification timestamp |

**Indexes**:
- Primary key index on `id` (automatic)
- Index on `user_id` (for fast user-scoped queries)
- Composite index on `(user_id, is_completed)` (for filtered queries)

**Foreign Keys**:
- `user_id` REFERENCES `users(id)` ON DELETE CASCADE

**Validation Rules**:
- `title`: Required, 1-200 characters, cannot be only whitespace
- `description`: Optional, 0-2000 characters
- `is_completed`: Boolean, defaults to false
- `user_id`: Must reference an existing user
- `created_at`: Automatically set on creation, immutable
- `updated_at`: Automatically updated on modification

**Business Rules**:
- Todos are private to the owning user (enforced at query level)
- Title cannot be empty or only whitespace
- Description is optional but recommended for complex tasks
- Completion status can be toggled multiple times
- Todos are permanently deleted when user is deleted (CASCADE)
- All queries MUST filter by `user_id` to enforce data isolation

**SQLModel Definition** (Python):
```python
from sqlmodel import SQLModel, Field
from datetime import datetime
from uuid import UUID, uuid4
from typing import Optional

class Todo(SQLModel, table=True):
    __tablename__ = "todos"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    is_completed: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
```

---

## Relationships

### User → Todo (One-to-Many)

- **Cardinality**: One User has Many Todos (1:N)
- **Ownership**: Each Todo belongs to exactly one User
- **Cascade**: Deleting a User deletes all their Todos (ON DELETE CASCADE)
- **Isolation**: Users cannot access other users' Todos

**Query Pattern** (Always filter by user_id):
```python
# Correct: User-scoped query
todos = session.exec(
    select(Todo).where(Todo.user_id == current_user_id)
).all()

# WRONG: Never query all todos without user filter
todos = session.exec(select(Todo)).all()  # ❌ SECURITY VIOLATION
```

---

## Request/Response Schemas

### User Schemas

**SignUpRequest** (Input):
```python
class SignUpRequest(BaseModel):
    email: EmailStr  # Pydantic email validation
    password: str = Field(min_length=8, max_length=100)
```

**SignInRequest** (Input):
```python
class SignInRequest(BaseModel):
    email: EmailStr
    password: str
```

**UserResponse** (Output):
```python
class UserResponse(BaseModel):
    id: UUID
    email: str
    created_at: datetime
    # Note: Never include hashed_password in responses
```

---

### Todo Schemas

**TodoCreate** (Input):
```python
class TodoCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
```

**TodoUpdate** (Input):
```python
class TodoUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    is_completed: Optional[bool] = None
```

**TodoResponse** (Output):
```python
class TodoResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    is_completed: bool
    created_at: datetime
    updated_at: datetime
```

---

## Database Migrations

### Initial Migration (Create Tables)

```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for fast authentication lookups
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Create todos table
CREATE TABLE todos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for efficient queries
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_user_completed ON todos(user_id, is_completed);

-- Create trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_todos_updated_at BEFORE UPDATE ON todos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## Data Isolation & Security

### Query-Level Enforcement

**CRITICAL**: All todo queries MUST include user_id filter to prevent data leakage.

**Correct Patterns**:
```python
# List user's todos
todos = session.exec(
    select(Todo)
    .where(Todo.user_id == current_user_id)
).all()

# Get specific todo with ownership verification
todo = session.exec(
    select(Todo)
    .where(Todo.id == todo_id)
    .where(Todo.user_id == current_user_id)
).first()

# Update todo with ownership verification
todo = session.get(Todo, todo_id)
if todo.user_id != current_user_id:
    raise HTTPException(status_code=403, detail="Not authorized")
```

**Incorrect Patterns** (Security Violations):
```python
# ❌ WRONG: No user filter
todos = session.exec(select(Todo)).all()

# ❌ WRONG: Only checking ID without user_id
todo = session.get(Todo, todo_id)

# ❌ WRONG: Trusting client-provided user_id
todo = session.exec(
    select(Todo).where(Todo.user_id == request.user_id)  # Client can manipulate
).first()
```

### Authentication Requirements

- User identity MUST be derived from JWT token claims
- Never trust user_id from request body or query parameters
- Always extract user_id from verified JWT token
- Return HTTP 401 for missing/invalid tokens
- Return HTTP 403 for valid tokens accessing unauthorized resources

---

## Performance Considerations

### Indexing Strategy

1. **Primary Keys**: Automatic B-tree indexes on `id` columns
2. **Foreign Keys**: Index on `todos.user_id` for fast joins and filters
3. **Composite Index**: `(user_id, is_completed)` for filtered queries
4. **Unique Constraint**: Index on `users.email` for authentication

### Query Optimization

- Use `select(Todo).where(Todo.user_id == ?)` instead of loading all todos
- Limit result sets (pagination) for users with many todos
- Use database-level filtering instead of application-level filtering
- Leverage composite index for status-filtered queries

### Expected Query Performance

- Single user's todos: <50ms (with index on user_id)
- Filtered todos (completed/pending): <50ms (with composite index)
- User authentication by email: <10ms (with unique index)
- Todo ownership verification: <10ms (indexed lookup)

---

## Validation Summary

### User Entity
- ✅ Email format validation (RFC 5322)
- ✅ Email uniqueness enforcement
- ✅ Password hashing (bcrypt, 12 rounds)
- ✅ Immutable created_at timestamp

### Todo Entity
- ✅ Title required (1-200 chars, no whitespace-only)
- ✅ Description optional (0-2000 chars)
- ✅ User ownership enforced (foreign key + query filters)
- ✅ Automatic timestamp management (created_at, updated_at)
- ✅ Boolean completion status with default

### Security
- ✅ Query-level user_id filtering on all operations
- ✅ JWT-based user identity (never trust client input)
- ✅ Cascade deletion (user deletion removes todos)
- ✅ No cross-user data access permitted
