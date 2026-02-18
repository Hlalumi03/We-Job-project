from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float, ForeignKey, Enum, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum
from app.database import Base


class JobCategory(str, enum.Enum):
    """Job Category Enum"""
    IT = "IT"
    FINANCE = "Finance"
    MARKETING = "Marketing"
    HR = "HR"
    SALES = "Sales"
    OPERATIONS = "Operations"
    DESIGN = "Design"
    OTHER = "Other"


class JobLevel(str, enum.Enum):
    """Job Experience Level"""
    ENTRY = "Entry Level"
    MID = "Mid Level"
    SENIOR = "Senior Level"
    DIRECTOR = "Director"


class User(Base):
    """User Model"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False)
    applications = relationship("JobApplication", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User {self.username}>"


class UserProfile(Base):
    """User Profile Model"""
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    phone_number = Column(String(20), nullable=True)
    bio = Column(Text, nullable=True)
    profile_picture_url = Column(String(500), nullable=True)
    resume_url = Column(String(500), nullable=True)
    location = Column(String(100), nullable=True)
    skills = Column(String(500), nullable=True)  # Comma separated
    years_of_experience = Column(Integer, default=0)
    current_company = Column(String(100), nullable=True)
    current_position = Column(String(100), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    portfolio_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="profile")

    def __repr__(self):
        return f"<UserProfile {self.user_id}>"


class Job(Base):
    """Job Listing Model"""
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    requirements = Column(Text, nullable=False)
    company_name = Column(String(255), nullable=False, index=True)
    company_logo_url = Column(String(500), nullable=True)
    company_description = Column(Text, nullable=True)
    location = Column(String(100), nullable=False)
    job_type = Column(String(50), nullable=False)  # Full-time, Part-time, Contract, etc.
    employment_type = Column(String(50), nullable=False)  # Permanent, Temporary, etc.
    salary_min = Column(Float, nullable=True)
    salary_max = Column(Float, nullable=True)
    currency = Column(String(10), default="USD")
    category = Column(Enum(JobCategory), nullable=False)
    experience_level = Column(Enum(JobLevel), nullable=False)
    posted_date = Column(DateTime, server_default=func.now())
    deadline = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True, index=True)
    is_featured = Column(Boolean, default=False)
    expiry_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    applications = relationship("JobApplication", back_populates="job", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Job {self.title}>"


class JobApplication(Base):
    """Job Application Model"""
    __tablename__ = "job_applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, index=True)
    cover_letter = Column(Text, nullable=True)
    resume_url = Column(String(500), nullable=True)
    status = Column(String(50), default="pending")  # pending, reviewing, accepted, rejected
    applied_date = Column(DateTime, server_default=func.now())
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="applications")
    job = relationship("Job", back_populates="applications")

    def __repr__(self):
        return f"<JobApplication {self.user_id}-{self.job_id}>"
