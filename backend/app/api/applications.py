from fastapi import APIRouter, Depends, HTTPException, status, Header, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.domain.schemas import (
    JobApplicationCreate, JobApplicationResponse, ApplicationListResponse
)
from app.application.services import JobApplicationService, JobService, UserProfileService
from app.infrastructure.security import SecurityService

router = APIRouter(prefix="/api/applications", tags=["applications"])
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


@router.post("/{job_id}", response_model=JobApplicationResponse, status_code=status.HTTP_201_CREATED)
def apply_for_job(
    job_id: int,
    app_create: JobApplicationCreate,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Apply for a job"""
    # Check if user has profile
    profile_service = UserProfileService(db)
    profile = profile_service.get_profile_by_user_id(user_id)
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please create your profile first before applying for jobs",
        )

    # Check if job exists
    job_service = JobService(db)
    job = job_service.get_job_by_id(job_id)
    if job is None or not job.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or is no longer active",
        )

    # Create application
    app_service = JobApplicationService(db)
    try:
        application = app_service.create_application(user_id, job_id, app_create)
        return application
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.get("/my-applications", response_model=List[ApplicationListResponse])
def get_my_applications(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Get user's job applications"""
    app_service = JobApplicationService(db)
    applications, total = app_service.get_user_applications(user_id, skip, limit)
    return applications


@router.get("/{app_id}", response_model=JobApplicationResponse)
def get_application(
    app_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Get application details"""
    app_service = JobApplicationService(db)
    application = app_service.get_application_by_id(app_id)

    if application is None or application.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )

    return application
