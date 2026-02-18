from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from app.database import get_db
from app.domain.schemas import (
    UserProfileCreate, UserProfileResponse, UserProfileUpdate
)
from app.application.services import UserProfileService, UserService
from app.infrastructure.security import SecurityService
from typing import Optional

router = APIRouter(prefix="/api/profile", tags=["profile"])
security_service = SecurityService()


def get_current_user_id(authorization: Optional[str] = Header(None)) -> int:
    """Extract and validate current user from token"""
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )

    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            raise ValueError()
    except (ValueError, IndexError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header",
        )

    payload = security_service.decode_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )

    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )

    return int(user_id)


@router.post("/create", response_model=UserProfileResponse, status_code=status.HTTP_201_CREATED)
def create_profile(
    profile_create: UserProfileCreate,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Create user profile"""
    # Verify user exists
    user_service = UserService(db)
    user = user_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    profile_service = UserProfileService(db)
    try:
        profile = profile_service.create_profile(user_id, profile_create)
        return profile
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.get("/me", response_model=UserProfileResponse)
def get_my_profile(
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Get current user's profile"""
    profile_service = UserProfileService(db)
    profile = profile_service.get_profile_by_user_id(user_id)

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found. Please create one first.",
        )

    return profile


@router.put("/update", response_model=UserProfileResponse)
def update_profile(
    profile_update: UserProfileUpdate,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Update user profile"""
    profile_service = UserProfileService(db)
    try:
        profile = profile_service.update_profile(user_id, profile_update)
        return profile
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
