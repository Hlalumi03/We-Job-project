# Running the Full Stack Application

Complete guide for running both backend and frontend together.

## Prerequisites

- Python 3.8+
- Node.js 14+
- PostgreSQL 12+
- Two terminal windows (one for backend, one for frontend)

## Step 1: Setup Backend

### Terminal 1 (Backend):

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# OR
source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Setup .env file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL=postgresql://username:password@localhost/we_job_db
```

### Setup PostgreSQL Database

```bash
# Create database
createdb we_job_db

# Run migrations
alembic upgrade head
```

### Start Backend Server

```bash
# Still in backend directory
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
Uvicorn running on http://0.0.0.0:8000
```

Visit http://localhost:8000/docs to verify API is running.

## Step 2: Setup Frontend

### Terminal 2 (Frontend):

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

You should see:
```
VITE v5.0.0 ready in 123 ms
➜  Local:   http://localhost:3000/
```

Visit http://localhost:3000 in your browser.

## Testing the Application

### 1. Create Account

1. Go to http://localhost:3000
2. Click "Register" or "Get Started"
3. Fill in email, username, password
4. Click "Create Account"

### 2. Login

1. Click "Login" in header
2. Enter email and password
3. Click "Login"

### 3. Create Profile

1. After login, you'll be redirected to create profile
2. Fill in profile details (name, bio, skills, etc.)
3. Click "Create Profile"

### 4. Browse Jobs

1. Click "Jobs" in header
2. Search or filter jobs
3. Click "Apply" to apply for a job

### 5. View Applications

1. Click "My Applications" in header
2. See all your job applications

## Debugging

### Backend Issues

Check backend terminal logs:
```
INFO: Uvicorn running on http://0.0.0.0:8000
INFO: Application startup complete
```

View API documentation:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

Test API with curl:
```bash
# Get featured jobs
curl http://localhost:8000/api/jobs/featured

# Check health
curl http://localhost:8000/health
```

### Frontend Issues

Check frontend terminal logs for build errors.

Open browser DevTools:
- F12 or Right-click → Inspect
- Console tab for JavaScript errors
- Network tab for API calls
- Application tab for localStorage/tokens

### Database Issues

Connect to PostgreSQL database:
```bash
psql -U username -d we_job_db

# List tables
\dt

# View users
SELECT * FROM users;

# Exit
\q
```

### API Integration Issues

1. **CORS Errors**: Check backend CORS middleware in `app/main.py`
2. **Token Issues**: Check localStorage in browser → Application tab
3. **API URL**: Check `vite.config.js` proxy configuration

## Sample Data

Create sample jobs in PostgreSQL:

```sql
INSERT INTO jobs (
  title, description, requirements, company_name, location,
  job_type, employment_type, category, experience_level
) VALUES (
  'Senior React Developer',
  'We are looking for an experienced React developer...',
  'React, Node.js, PostgreSQL, 5+ years experience...',
  'Tech Corp',
  'San Francisco, CA',
  'Full-time',
  'Permanent',
  'IT',
  'SENIOR'
);
```

Or use the API:
```bash
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "title": "Senior React Developer",
    "description": "...",
    "requirements": "...",
    "company_name": "Tech Corp",
    "location": "San Francisco",
    "job_type": "Full-time",
    "employment_type": "Permanent",
    "category": "IT",
    "experience_level": "SENIOR"
  }'
```

## Stopping the Application

### Stop Backend
Press `Ctrl+C` in backend terminal

### Stop Frontend
Press `Ctrl+C` in frontend terminal

### Stop PostgreSQL
```bash
# Windows: Services → PostgreSQL → Stop
# macOS: brew services stop postgresql
# Linux: sudo systemctl stop postgresql
```

## Common Issues & Solutions

### Database Connection Failed
```
Error: could not connect to server
```
Solution: Ensure PostgreSQL is running and DATABASE_URL is correct

### Port Already in Use
```
Address already in use
```
Solution: Kill process or use different port
```bash
# Backend: different port
uvicorn app.main:app --port 8001

# Frontend: different port
npm run dev -- --port 3001
```

### Module Not Found
```
ModuleNotFoundError: No module named 'fastapi'
```
Solution: Activate virtual environment and reinstall requirements
```bash
venv\Scripts\activate
pip install -r requirements.txt
```

### Dependencies Missing (Frontend)
```
Cannot find module '@vitejs/plugin-react'
```
Solution: Install node_modules
```bash
npm install
```

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
Solution: Check backend CORS configuration and ensure frontend URL is allowed

## Next Steps

- [ ] Customize branding and colors
- [ ] Add more job categories
- [ ] Implement email notifications
- [ ] Add user avatars
- [ ] Setup admin dashboard
- [ ] Deploy to production
- [ ] Configure domain name
- [ ] Enable SSL/HTTPS
- [ ] Setup email service
- [ ] Add analytics

## File Locations for Configuration

| File | Purpose | Location |
|------|---------|----------|
| Database URL | Backend database | `backend/.env` |
| JWT Secret | Backend security | `backend/.env` |
| API Base URL | Frontend API | `frontend/.env.local` |
| Colors | Frontend styling | `frontend/tailwind.config.js` |
| API Routes | Backend endpoints | `backend/app/api/*.py` |
| Pages | Frontend pages | `frontend/src/pages/*.jsx` |

## Performance Tips

### Backend
- Use database indexes
- Enable query caching
- Monitor with slow query log

### Frontend
- Enable browser caching
- Lazy load routes
- Compress images
- Use CDN for static assets

## For Production

See in-depth guides:
- Backend: `backend/SETUP.md`
- Frontend: `frontend/SETUP.md`
- Main README: `README.md`
