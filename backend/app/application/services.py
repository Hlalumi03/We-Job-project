from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from datetime import datetime, timedelta
from typing import Optional, List
from app.domain.models import User, UserProfile, Job, JobApplication, JobCategory, JobLevel
from app.domain.schemas import (
    UserCreate, UserProfileCreate, UserProfileUpdate, JobCreate, JobUpdate,
    JobApplicationCreate
)
from app.infrastructure.security import SecurityService


class UserService:
    """User management service"""

    def __init__(self, db: Session):
        self.db = db
        self.security = SecurityService()

    def create_user(self, user_create: UserCreate) -> User:
        """Create new user"""
        db_user = User(
            email=user_create.email,
            username=user_create.username,
            hashed_password=self.security.hash_password(user_create.password),
        )
        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)
        return db_user

    def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email"""
        return self.db.query(User).filter(User.email == email).first()

    def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username"""
        return self.db.query(User).filter(User.username == username).first()

    def get_user_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID"""
        return self.db.query(User).filter(User.id == user_id).first()

    def get_user_with_profile(self, user_id: int) -> Optional[User]:
        """Get user with profile"""
        return self.db.query(User).filter(User.id == user_id).first()

    def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """Authenticate user"""
        user = self.get_user_by_email(email)
        if not user:
            return None
        if not self.security.verify_password(password, user.hashed_password):
            return None
        return user


class UserProfileService:
    """User profile management service"""

    def __init__(self, db: Session):
        self.db = db

    def create_profile(
        self, user_id: int, profile_create: UserProfileCreate
    ) -> UserProfile:
        """Create user profile"""
        # Check if profile already exists
        existing_profile = self.db.query(UserProfile).filter(
            UserProfile.user_id == user_id
        ).first()
        if existing_profile:
            raise ValueError("User profile already exists")

        db_profile = UserProfile(
            user_id=user_id,
            first_name=profile_create.first_name,
            last_name=profile_create.last_name,
            phone_number=profile_create.phone_number,
            bio=profile_create.bio,
            location=profile_create.location,
            skills=profile_create.skills,
            years_of_experience=profile_create.years_of_experience,
            current_company=profile_create.current_company,
            current_position=profile_create.current_position,
            linkedin_url=profile_create.linkedin_url,
            portfolio_url=profile_create.portfolio_url,
        )
        self.db.add(db_profile)
        self.db.commit()
        self.db.refresh(db_profile)
        return db_profile

    def get_profile_by_user_id(self, user_id: int) -> Optional[UserProfile]:
        """Get profile by user ID"""
        return self.db.query(UserProfile).filter(
            UserProfile.user_id == user_id
        ).first()

    def update_profile(
        self, user_id: int, profile_update: UserProfileUpdate
    ) -> UserProfile:
        """Update user profile"""
        profile = self.get_profile_by_user_id(user_id)
        if not profile:
            raise ValueError("Profile not found")

        update_data = profile_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(profile, field, value)

        self.db.commit()
        self.db.refresh(profile)
        return profile


class JobService:
    """Job management service"""

    def __init__(self, db: Session):
        self.db = db

    def create_job(self, job_create: JobCreate) -> Job:
        """Create new job listing"""
        db_job = Job(
            title=job_create.title,
            description=job_create.description,
            requirements=job_create.requirements,
            company_name=job_create.company_name,
            company_logo_url=job_create.company_logo_url,
            company_description=job_create.company_description,
            location=job_create.location,
            job_type=job_create.job_type,
            employment_type=job_create.employment_type,
            salary_min=job_create.salary_min,
            salary_max=job_create.salary_max,
            currency=job_create.currency,
            category=job_create.category,
            experience_level=job_create.experience_level,
            deadline=job_create.deadline,
            is_featured=job_create.is_featured,
        )
        self.db.add(db_job)
        self.db.commit()
        self.db.refresh(db_job)
        return db_job

    def get_job_by_id(self, job_id: int) -> Optional[Job]:
        """Get job by ID"""
        return self.db.query(Job).filter(Job.id == job_id).first()

    def get_active_jobs(
        self,
        skip: int = 0,
        limit: int = 10,
        category: Optional[str] = None,
        location: Optional[str] = None,
        search: Optional[str] = None,
    ) -> tuple[List[Job], int]:
        """Get active job listings with filters"""
        query = self.db.query(Job).filter(Job.is_active == True)

        if category:
            query = query.filter(Job.category == category)
        if location:
            query = query.filter(Job.location.ilike(f"%{location}%"))
        if search:
            query = query.filter(
                or_(
                    Job.title.ilike(f"%{search}%"),
                    Job.description.ilike(f"%{search}%"),
                    Job.company_name.ilike(f"%{search}%"),
                )
            )

        total = query.count()
        jobs = query.order_by(Job.posted_date.desc()).offset(skip).limit(limit).all()
        return jobs, total

    def get_featured_jobs(self, limit: int = 5) -> List[Job]:
        """Get featured jobs"""
        return self.db.query(Job).filter(
            and_(Job.is_active == True, Job.is_featured == True)
        ).order_by(Job.posted_date.desc()).limit(limit).all()

    def update_job(self, job_id: int, job_update: JobUpdate) -> Optional[Job]:
        """Update job listing"""
        job = self.get_job_by_id(job_id)
        if not job:
            return None

        update_data = job_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(job, field, value)

        self.db.commit()
        self.db.refresh(job)
        return job

    def get_new_jobs(
        self,
        skip: int = 0,
        limit: int = 10,
        days: int = 7,
    ) -> tuple[List[Job], int]:
        """Get recently posted jobs (last N days)"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        query = self.db.query(Job).filter(
            and_(
                Job.is_active == True,
                Job.posted_date >= cutoff_date
            )
        )
        total = query.count()
        jobs = query.order_by(Job.posted_date.desc()).offset(skip).limit(limit).all()
        return jobs, total

    def get_expired_jobs(
        self,
        skip: int = 0,
        limit: int = 10,
    ) -> tuple[List[Job], int]:
        """Get expired job listings"""
        query = self.db.query(Job).filter(
            or_(
                and_(
                    Job.deadline != None,
                    Job.deadline < datetime.utcnow()
                ),
                and_(
                    Job.expiry_date != None,
                    Job.expiry_date < datetime.utcnow()
                )
            )
        )
        total = query.count()
        jobs = query.order_by(Job.posted_date.desc()).offset(skip).limit(limit).all()
        return jobs, total

    def get_jobs_with_stats(
        self,
        skip: int = 0,
        limit: int = 10,
        sort_by: str = "applications",
    ) -> tuple[List[dict], int]:
        """Get jobs with application counts and posting duration"""
        from sqlalchemy import func
        
        query = self.db.query(
            Job,
            func.count(JobApplication.id).label("application_count")
        ).outerjoin(
            JobApplication, Job.id == JobApplication.job_id
        ).filter(
            Job.is_active == True
        ).group_by(Job.id)

        total = self.db.query(Job).filter(Job.is_active == True).count()

        if sort_by == "applications":
            query = query.order_by(func.count(JobApplication.id).desc())
        else:
            query = query.order_by(Job.posted_date.desc())

        results = query.offset(skip).limit(limit).all()
        
        jobs_with_stats = []
        for job, app_count in results:
            jobs_with_stats.append({
                "job": job,
                "application_count": app_count or 0,
                "days_posted": (datetime.utcnow() - job.posted_date).days
            })
        
        return jobs_with_stats, total

    def deactivate_expired_jobs(self) -> int:
        """Deactivate jobs that have passed their expiry date"""
        expired_jobs = self.db.query(Job).filter(
            and_(
                Job.is_active == True,
                Job.expiry_date < datetime.utcnow()
            )
        ).all()

        count = 0
        for job in expired_jobs:
            job.is_active = False
            count += 1

        self.db.commit()
        return count


class JobApplicationService:
    """Job application management service"""

    def __init__(self, db: Session):
        self.db = db

    def create_application(
        self, user_id: int, job_id: int, app_create: JobApplicationCreate
    ) -> JobApplication:
        """Create job application"""
        # Check if user has already applied
        existing_app = self.db.query(JobApplication).filter(
            and_(
                JobApplication.user_id == user_id,
                JobApplication.job_id == job_id,
            )
        ).first()
        if existing_app:
            raise ValueError("You have already applied for this job")

        db_app = JobApplication(
            user_id=user_id,
            job_id=job_id,
            cover_letter=app_create.cover_letter,
        )
        self.db.add(db_app)
        self.db.commit()
        self.db.refresh(db_app)
        return db_app

    def get_application_by_id(self, app_id: int) -> Optional[JobApplication]:
        """Get application by ID"""
        return self.db.query(JobApplication).filter(
            JobApplication.id == app_id
        ).first()

    def get_user_applications(
        self, user_id: int, skip: int = 0, limit: int = 10
    ) -> tuple[List[JobApplication], int]:
        """Get user's applications"""
        query = self.db.query(JobApplication).filter(
            JobApplication.user_id == user_id
        )
        total = query.count()
        apps = query.order_by(JobApplication.applied_date.desc()).offset(skip).limit(limit).all()
        return apps, total

    def get_job_applications(self, job_id: int) -> List[JobApplication]:
        """Get all applications for a job"""
        return self.db.query(JobApplication).filter(
            JobApplication.job_id == job_id
        ).order_by(JobApplication.applied_date.desc()).all()
