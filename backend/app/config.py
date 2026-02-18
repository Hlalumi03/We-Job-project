from pydantic_settings import BaseSettings
from functools import lru_cache
import os


class Settings(BaseSettings):
    """Application Settings"""
    
    # Database
    database_url: str = "postgresql://user:password@localhost/we_job_db"
    
    # JWT
    secret_key: str = "your-secret-key-here-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # App
    debug: bool = True
    environment: str = "development"
    server_host: str = "0.0.0.0"
    server_port: int = 8000
    
    # Job Scheduler
    job_update_hours: int = 24
    
    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()
