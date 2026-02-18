# Backend Setup Guide

## Quick Start

### 1. Prerequisites
- Python 3.8+
- PostgreSQL 12+
- pip (Python package manager)

### 2. Virtual Environment Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Database Configuration

```bash
# Create PostgreSQL database
createdb we_job_db

# Create .env file from example
cp .env.example .env

# Edit .env with your database credentials
```

Update `.env`:
```
DATABASE_URL=postgresql://username:password@localhost/we_job_db
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DEBUG=True
ENVIRONMENT=development
```

### 5. Database Migrations

```bash
# Run all migrations
alembic upgrade head

# Create new migration (if needed)
alembic revision --autogenerate -m "Description of changes"
```

### 6. Run the Server

```bash
# Development mode with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

Visit the API:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## Architecture Layers

### Domain Layer (`app/domain/`)
Contains pure business logic and data models:
- `models.py`: SQLAlchemy ORM models (User, Job, Application, etc.)
- `schemas.py`: Pydantic validation schemas

### Application Layer (`app/application/`)
Business logic and services:
- `services.py`: Service classes handling core operations

### Infrastructure Layer (`app/infrastructure/`)
External integrations and utilities:
- `security.py`: JWT and password hashing
- `scheduler.py`: Background job scheduling

### API Layer (`app/api/`)
HTTP endpoints and routing:
- `auth.py`: Authentication endpoints
- `profile.py`: Profile management endpoints
- `jobs.py`: Job listing endpoints
- `applications.py`: Application endpoints

## File Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── profile.py
│   │   ├── jobs.py
│   │   └── applications.py
│   ├── application/
│   │   ├── __init__.py
│   │   └── services.py
│   ├── domain/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── infrastructure/
│   │   ├── __init__.py
│   │   ├── security.py
│   │   └── scheduler.py
│   ├── __init__.py
│   ├── config.py
│   ├── database.py
│   └── main.py
├── migrations/
│   ├── 001_initial.py
│   ├── env.py
│   └── __pycache__/
├── tests/
├── .env.example
├── .gitignore
├── alembic.ini
├── requirements.txt
└── README.md
```

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| FastAPI | 0.104.1 | Web framework |
| Uvicorn | 0.24.0 | ASGI server |
| SQLAlchemy | 2.0.23 | ORM |
| psycopg2 | 2.9.9 | PostgreSQL driver |
| python-jose | 3.3.0 | JWT handling |
| passlib | 1.7.4 | Password hashing |
| bcrypt | 4.1.1 | Encryption |
| APScheduler | 3.10.4 | Task scheduling |
| Alembic | 1.12.1 | Migrations |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/me` - Get current user

### Profiles
- `POST /api/profile/create` - Create profile
- `GET /api/profile/me` - Get profile
- `PUT /api/profile/update` - Update profile

### Jobs
- `GET /api/jobs/featured` - Get featured jobs
- `GET /api/jobs/search` - Search jobs
- `GET /api/jobs/{job_id}` - Get job details
- `POST /api/jobs/` - Create job
- `PUT /api/jobs/{job_id}` - Update job

### Applications
- `POST /api/applications/{job_id}` - Apply for job
- `GET /api/applications/my-applications` - Get my applications
- `GET /api/applications/{app_id}` - Get application

## Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest tests/

# Run with coverage
pytest --cov=app tests/
```

## Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
# Windows: Check Services
# macOS: brew services list
# Linux: sudo systemctl status postgresql

# Verify DATABASE_URL in .env
# Format: postgresql://username:password@host:port/database
```

### Migration Issues
```bash
# Reset database (be careful!)
dropdb we_job_db
createdb we_job_db
alembic upgrade head
```

### Port Already in Use
```bash
# Use different port
uvicorn app.main:app --reload --port 8001
```

## Production Deployment

### Environment Setup
```bash
# Create production .env
cp .env.example .env.production
```

Update for production:
```
DEBUG=False
ENVIRONMENT=production
DATABASE_URL=<production_db_url>
SECRET_KEY=<long-random-secret-key>
```

### Security Checklist
- [ ] Change SECRET_KEY to secure random value
- [ ] Set DEBUG=False
- [ ] Use HTTPS in production
- [ ] Set CORS origins appropriately
- [ ] Use environment variables for sensitive data
- [ ] Enable database backups
- [ ] Setup error logging
- [ ] Configure rate limiting

### Docker Deployment

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t we-job-backend .
docker run -p 8000:8000 --env-file .env we-job-backend
```

## Performance Optimization

### Database Optimization
- Use indexes on frequently queried fields
- Implement connection pooling
- Use query caching when appropriate

### API Optimization
- Enable gzip compression
- Implement pagination
- Use eager loading for relationships
- Cache frequently accessed data

### Monitoring
- Setup logging with appropriate levels
- Monitor API response times
- Track database query performance
- Setup alerts for errors

## Additional Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Authentication](https://tools.ietf.org/html/rfc7519)
