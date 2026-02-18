from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.database import SessionLocal
from app.application.services import JobService
from app.config import get_settings
import logging

logger = logging.getLogger(__name__)
settings = get_settings()


class JobScheduler:
    """Background job scheduler"""

    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.is_running = False

    @staticmethod
    def deactivate_expired_jobs(db: Session):
        """Deactivate jobs that have passed their expiry date"""
        try:
            service = JobService(db)
            count = service.deactivate_expired_jobs()
            logger.info(f"Deactivated {count} expired jobs")
        except Exception as e:
            logger.error(f"Error deactivating jobs: {str(e)}")

    @staticmethod
    def generate_new_jobs(db: Session):
        """Generate new jobs (sample implementation)"""
        try:
            # This can be integrated with your job data source
            # For now, this is a placeholder for your job generation logic
            logger.info("Job generation task executed")
        except Exception as e:
            logger.error(f"Error generating jobs: {str(e)}")

    def start(self):
        """Start the scheduler"""
        if self.is_running:
            return

        # Job expiry check - every hour
        self.scheduler.add_job(
            self.deactivate_expired_jobs,
            trigger=IntervalTrigger(hours=1),
            args=[SessionLocal()],
            id="deactivate_expired_jobs",
            name="Deactivate Expired Jobs",
            replace_existing=True,
        )

        # New jobs generation - every 24 hours
        self.scheduler.add_job(
            self.generate_new_jobs,
            trigger=IntervalTrigger(hours=settings.job_update_hours),
            args=[SessionLocal()],
            id="generate_new_jobs",
            name="Generate New Jobs",
            replace_existing=True,
        )

        self.scheduler.start()
        self.is_running = True
        logger.info("Job scheduler started successfully")

    def stop(self):
        """Stop the scheduler"""
        if self.is_running:
            self.scheduler.shutdown()
            self.is_running = False
            logger.info("Job scheduler stopped")


# Global scheduler instance
job_scheduler = JobScheduler()
