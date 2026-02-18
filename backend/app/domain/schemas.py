from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List
from enum import Enum


class JobCategorySchema(str, Enum):
    """Job Category"""
    IT = "IT"
    FINANCE = "Finance"
    MARKETING = "Marketing"
    HR = "HR"
    SALES = "Sales"
    OPERATIONS = "Operations"
    DESIGN = "Design"
    OTHER = "Other"


class JobLevelSchema(str, Enum):
    """Job Experience Level"""
    ENTRY = "Entry Level"
    MID = "Mid Level"
    SENIOR = "Senior Level"
    DIRECTOR = "Director"


# ==================== User Schemas ====================
class UserCreate(BaseModel):
    """User creation schema"""
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=8)


class UserProfileCreate(BaseModel):
    """User profile creation schema"""
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone_number: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[str] = None
    years_of_experience: int = 0
    current_company: Optional[str] = None
    current_position: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None


class UserProfileUpdate(BaseModel):
    """User profile update schema"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone_number: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[str] = None
    years_of_experience: Optional[int] = None
    current_company: Optional[str] = None
    current_position: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None


class UserProfileResponse(BaseModel):
    """User profile response schema"""
    id: int
    user_id: int
    first_name: str
    last_name: str
    phone_number: Optional[str]
    bio: Optional[str]
    location: Optional[str]
    skills: Optional[str]
    years_of_experience: int
    current_company: Optional[str]
    current_position: Optional[str]
    linkedin_url: Optional[str]
    portfolio_url: Optional[str]

    class Config:
        from_attributes = True


class UserResponse(BaseModel):
    """User response schema"""
    id: int
    email: str
    username: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    profile: Optional[UserProfileResponse] = None

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    """User login schema"""
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """Token response schema"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ==================== Job Schemas ====================
class JobCreate(BaseModel):
    """Job creation schema"""
    title: str = Field(..., min_length=5)
    description: str = Field(..., min_length=20)
    requirements: str = Field(..., min_length=20)
    company_name: str = Field(..., min_length=2)
    company_logo_url: Optional[str] = None
    company_description: Optional[str] = None
    location: str
    job_type: str
    employment_type: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    currency: str = "USD"
    category: JobCategorySchema
    experience_level: JobLevelSchema
    deadline: Optional[datetime] = None
    is_featured: bool = False


class JobUpdate(BaseModel):
    """Job update schema"""
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    company_name: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[str] = None
    employment_type: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    category: Optional[JobCategorySchema] = None
    experience_level: Optional[JobLevelSchema] = None
    deadline: Optional[datetime] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None


class JobResponse(BaseModel):
    """Job response schema"""
    id: int
    title: str
    description: str
    requirements: str
    company_name: str
    company_logo_url: Optional[str]
    company_description: Optional[str]
    location: str
    job_type: str
    employment_type: str
    salary_min: Optional[float]
    salary_max: Optional[float]
    currency: str
    category: JobCategorySchema
    experience_level: JobLevelSchema
    posted_date: datetime
    deadline: Optional[datetime]
    is_active: bool
    is_featured: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== Job Application Schemas ====================
class JobApplicationCreate(BaseModel):
    """Job application creation schema"""
    cover_letter: Optional[str] = None


class JobApplicationResponse(BaseModel):
    """Job application response schema"""
    id: int
    user_id: int
    job_id: int
    cover_letter: Optional[str]
    status: str
    applied_date: datetime
    job: JobResponse
    created_at: datetime

    class Config:
        from_attributes = True


class ApplicationListResponse(BaseModel):
    """Application list response"""
    id: int
    job_id: int
    status: str
    applied_date: datetime
    job: JobResponse

    class Config:
        from_attributes = True


# ==================== Pagination ====================
class PaginationParams(BaseModel):
    """Pagination parameters"""
    skip: int = Field(0, ge=0)
    limit: int = Field(10, ge=1, le=100)


class PaginatedResponse(BaseModel):
    """Paginated response"""
    total: int
    skip: int
    limit: int
    data: List[JobResponse]
