from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from ..database import get_session
from ..models.user import User
from ..schemas.auth import SignUpRequest, SignInRequest, AuthSuccessResponse, UserResponse
from ..services.auth_service import hash_password, verify_password
from ..middleware.auth_middleware import create_access_token, get_current_user
from uuid import UUID


router = APIRouter()


@router.post("/signup", response_model=AuthSuccessResponse, status_code=status.HTTP_201_CREATED)
async def signup(
    signup_data: SignUpRequest,
    session: AsyncSession = Depends(get_session)
):
    """Create a new user account."""
    # Check if user already exists
    result = await session.execute(
        select(User).where(User.email == signup_data.email.lower())
    )
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists"
        )

    # Create new user
    hashed_pw = hash_password(signup_data.password)
    new_user = User(
        email=signup_data.email.lower(),
        hashed_password=hashed_pw
    )

    session.add(new_user)
    await session.commit()
    await session.refresh(new_user)

    # Generate JWT token
    token = create_access_token(new_user.id)

    return AuthSuccessResponse(
        user=UserResponse.model_validate(new_user),
        token=token,
        message="Account created successfully"
    )


@router.post("/signin", response_model=AuthSuccessResponse)
async def signin(
    signin_data: SignInRequest,
    response: Response,
    session: AsyncSession = Depends(get_session)
):
    """Authenticate user and issue JWT token."""
    # Find user by email
    result = await session.execute(
        select(User).where(User.email == signin_data.email.lower())
    )
    user = result.scalar_one_or_none()

    # Verify credentials
    if not user or not verify_password(signin_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Generate JWT token
    token = create_access_token(user.id)

    # Set httpOnly cookie
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        secure=True,
        samesite="strict",
        max_age=3600
    )

    return AuthSuccessResponse(
        user=UserResponse.model_validate(user),
        token=token,
        message="Signed in successfully"
    )


@router.post("/logout")
async def logout(
    response: Response,
    current_user_id: UUID = Depends(get_current_user)
):
    """Log out user by clearing authentication cookie."""
    response.delete_cookie(key="token")
    return {"message": "Logged out successfully"}
