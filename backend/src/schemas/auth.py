from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import datetime


class SignUpRequest(BaseModel):
    """Request schema for user signup."""
    email: EmailStr
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "password": "SecurePass123!"
            }
        }


class SignInRequest(BaseModel):
    """Request schema for user signin."""
    email: EmailStr
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "password": "SecurePass123!"
            }
        }


class UserResponse(BaseModel):
    """Response schema for user data."""
    id: UUID
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class AuthSuccessResponse(BaseModel):
    """Response schema for successful authentication."""
    user: UserResponse
    token: str
    message: str
