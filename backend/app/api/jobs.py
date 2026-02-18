from fastapi import APIRouter, Depends, HTTPException, status, Header, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.domain.schemas import (
    JobCreate, JobResponse, JobUpdate, PaginatedResponse
)
from app.application.services import JobService, UserService
from app.infrastructure.security import SecurityService

router = APIRouter(prefix="/api/jobs", tags=["jobs"])
security_service = SecurityService()


def get_optional_user_id(authorization: Optional[str] = Header(None)) -> Optional[int]:
    """Extract user ID from token if provided"""
    if not authorization:
        return None

    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            return None
    except (ValueError, IndexError):
        return None

    payload = security_service.decode_token(token)
    if payload is None:
        return None

    user_id = payload.get("sub")
    return int(user_id) if user_id else None


@router.get("/featured", response_model=List[JobResponse])
def get_featured_jobs(db: Session = Depends(get_db)):
    """Get featured job listings"""
    job_service = JobService(db)
    jobs = job_service.get_featured_jobs(limit=5)
    return jobs


@router.get("/filter/new", response_model=PaginatedResponse)
def get_new_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    days: int = Query(7, ge=1),
    db: Session = Depends(get_db),
):
    """Get recently posted jobs (last N days)"""
    job_service = JobService(db)
    jobs, total = job_service.get_new_jobs(
        skip=skip,
        limit=limit,
        days=days,
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "data": jobs,
    }


@router.get("/filter/expired", response_model=PaginatedResponse)
def get_expired_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Get expired job listings"""
    job_service = JobService(db)
    jobs, total = job_service.get_expired_jobs(
        skip=skip,
        limit=limit,
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "data": jobs,
    }


@router.get("/filter/stats", response_model=dict)
def get_jobs_with_stats(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    sort_by: str = Query("applications", regex="^(applications|recent)$"),
    db: Session = Depends(get_db),
):
    """Get jobs with application counts and posting duration stats"""
    job_service = JobService(db)
    jobs_with_stats, total = job_service.get_jobs_with_stats(
        skip=skip,
        limit=limit,
        sort_by=sort_by,
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "data": jobs_with_stats,
    }


@router.get("/search", response_model=PaginatedResponse)
def search_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    category: Optional[str] = None,
    location: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Search and filter jobs"""
    job_service = JobService(db)
    jobs, total = job_service.get_active_jobs(
        skip=skip,
        limit=limit,
        category=category,
        location=location,
        search=search,
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "data": jobs,
    }


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    """Get job details by ID"""
    job_service = JobService(db)
    job = job_service.get_job_by_id(job_id)

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    return job


@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job_create: JobCreate,
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """Create new job listing (admin only)"""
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

    job_service = JobService(db)
    job = job_service.create_job(job_create)
    return job


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_update: JobUpdate,
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """Update job listing (admin only)"""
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

    job_service = JobService(db)
    job = job_service.update_job(job_id, job_update)

    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )

    return job
