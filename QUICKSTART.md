# Quick Start Guide

Get the We-Job application running in 5 minutes!

## Prerequisites
- Python 3.8+
- Node.js 14+
- PostgreSQL

## 1. Backend Setup (3 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# OR Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Update database URL in .env
# DATABASE_URL=postgresql://username:password@localhost/we_job_db

# Create database
createdb we_job_db

# Run migrations
alembic upgrade head

# Start server
uvicorn app.main:app --reload
```

**Backend running at**: http://localhost:8000

## 2. Frontend Setup (2 minutes)

In a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

**Frontend running at**: http://localhost:3000

## 3. Test the Application

1. **Visit** http://localhost:3000
2. **Click** "Get Started" or "Register"
3. **Create account** with email and password
4. **Create profile** with your details
5. **Browse jobs** and apply

## Common Commands

### Backend
```bash
# View API docs
http://localhost:8000/docs

# Run tests
pytest tests/

# Create migration
alembic revision --autogenerate -m "Description"

# Open database
psql -U username -d we_job_db
```

### Frontend
```bash
# Production build
npm run build

# Preview build
npm run preview

# Lint code
npm run lint
```

## Project Structure

```
We-Job-project/
├── backend/          # FastAPI application
├── frontend/         # React application
├── README.md         # Main documentation
├── RUNNING.md        # How to run app
├── ARCHITECTURE.md   # Architecture details
└── API_REFERENCE.md  # API documentation
```

## Documentation

- **Project Overview**: [README.md](README.md)
- **How to Run**: [RUNNING.md](RUNNING.md)
- **Architecture**: [ARCHITECTURE.md](ARCHITECTURE.md)
- **API Reference**: [API_REFERENCE.md](API_REFERENCE.md)
- **Backend Setup**: [backend/SETUP.md](backend/SETUP.md)
- **Frontend Setup**: [frontend/SETUP.md](frontend/SETUP.md)

## Features

✅ User registration and authentication
✅ Profile creation and management
✅ Browse job listings with filters
✅ Apply for jobs with cover letters
✅ Track applications
✅ Automatic job updates every 24 hours
✅ Modern, responsive UI
✅ JWT-based security
✅ Database migrations
✅ Clean architecture

## Default Test Account

After setup, create an account to test:
- Email: `test@example.com`
- Password: `password123` (min 8 chars)

## Troubleshooting

### Backend won't start
1. Check PostgreSQL is running
2. Verify DATABASE_URL in .env
3. Run: `alembic upgrade head`

### Frontend won't start
1. Install Node.js if not present
2. Run: `npm install`
3. Check port 3000 is available

### Database errors
```bash
# Reset database
dropdb we_job_db
createdb we_job_db
alembic upgrade head
```

## Next Steps

1. **Customize branding**: Update colors in `frontend/tailwind.config.js`
2. **Add more features**: See ARCHITECTURE.md for patterns
3. **Deploy**: Follow production guides in backend/SETUP.md
4. **Database backups**: Setup PostgreSQL backups
5. **Error monitoring**: Implement Sentry or similar

## Support

Issues? Check the documentation:
1. [README.md](README.md) - Overview
2. [API_REFERENCE.md](API_REFERENCE.md) - API details
3. [ARCHITECTURE.md](ARCHITECTURE.md) - Code structure

Or create an issue on GitHub.

---

✨ **You're all set!** Start the servers and begin developing.
