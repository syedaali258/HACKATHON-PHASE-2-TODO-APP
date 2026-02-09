"""Dependency injection for authentication and database."""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import verify_jwt
from app.database import get_db


# HTTP Bearer security scheme
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> str:
    """
    Extract and verify JWT token, return user_id.

    This dependency is used on all protected routes to ensure:
    1. Request has valid Authorization header with Bearer token
    2. Token is verified and not expired
    3. User ID is extracted from token 'sub' claim

    Args:
        credentials: HTTP Bearer credentials from Authorization header

    Returns:
        str: User ID from JWT token

    Raises:
        HTTPException: 401 if token is missing, invalid, or expired
    """
    token = credentials.credentials
    user_id = verify_jwt(token)
    return user_id
