# API Reference Guide

Complete API documentation for We-Job platform.

## Base URL
```
http://localhost:8000
```

## Authentication

All endpoints except `/register` and `/login` require Bearer token authentication.

```
Authorization: Bearer {access_token}
```

---

## Authentication Endpoints

### Register User
Create a new user account.

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securepassword123"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-02-18T10:00:00",
  "profile": null
}
```

**Errors:**
- `400`: Email already registered or username taken
- `422`: Invalid email format or password too short

---

### Login User
Authenticate and receive access token.

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "johndoe",
    "is_active": true,
    "is_verified": false,
    "created_at": "2024-02-18T10:00:00",
    "profile": null
  }
}
```

**Errors:**
- `401`: Invalid email or password

---

### Get Current User
Retrieve authenticated user profile.

```http
GET /api/auth/me
Authorization: Bearer {access_token}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-02-18T10:00:00",
  "profile": {
    "id": 1,
    "user_id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "phone_number": "+1234567890",
    "bio": "Passionate developer...",
    "location": "San Francisco, CA",
    "skills": "React, Node.js, Python",
    "years_of_experience": 5,
    "current_company": "Tech Corp",
    "current_position": "Senior Developer",
    "linkedin_url": "https://linkedin.com/in/johndoe",
    "portfolio_url": "https://johndoe.dev",
    "created_at": "2024-02-18T10:05:00"
  }
}
```

---

## Profile Endpoints

### Create Profile
Create user profile (required before applying for jobs).

```http
POST /api/profile/create
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+1234567890",
  "bio": "Passionate software developer with 5 years experience",
  "location": "San Francisco, CA",
  "skills": "React, Node.js, Python, PostgreSQL",
  "years_of_experience": 5,
  "current_company": "Tech Corp",
  "current_position": "Senior Developer",
  "linkedin_url": "https://linkedin.com/in/johndoe",
  "portfolio_url": "https://johndoe.dev"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "user_id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+1234567890",
  "bio": "Passionate software developer...",
  "location": "San Francisco, CA",
  "skills": "React, Node.js, Python, PostgreSQL",
  "years_of_experience": 5,
  "current_company": "Tech Corp",
  "current_position": "Senior Developer",
  "linkedin_url": "https://linkedin.com/in/johndoe",
  "portfolio_url": "https://johndoe.dev"
}
```

**Errors:**
- `400`: Profile already exists
- `422`: Validation error

---

### Get Profile
Retrieve user's profile.

```http
GET /api/profile/me
Authorization: Bearer {access_token}
```

**Response (200 OK):** Same as Create Profile response

**Errors:**
- `404`: Profile not found

---

### Update Profile
Update existing profile.

```http
PUT /api/profile/update
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "first_name": "John",
  "bio": "Updated bio",
  "years_of_experience": 6
}
```

All fields are optional. Only provided fields are updated.

**Response (200 OK):** Updated profile object

---

## Job Endpoints

### Get Featured Jobs
Retrieve featured/highlighted job listings.

```http
GET /api/jobs/featured
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Senior React Developer",
    "description": "We are seeking a talented React developer...",
    "requirements": "5+ years React experience, Node.js...",
    "company_name": "Tech Corp",
    "company_logo_url": "https://example.com/logo.png",
    "company_description": "Leading tech company...",
    "location": "San Francisco, CA",
    "job_type": "Full-time",
    "employment_type": "Permanent",
    "salary_min": 120000,
    "salary_max": 160000,
    "currency": "USD",
    "category": "IT",
    "experience_level": "SENIOR",
    "posted_date": "2024-02-18T10:00:00",
    "deadline": "2024-03-18T23:59:59",
    "is_active": true,
    "is_featured": true,
    "created_at": "2024-02-18T10:00:00"
  }
]
```

---

### Search Jobs
Search and filter job listings.

```http
GET /api/jobs/search?skip=0&limit=10&search=React&location=San%20Francisco&category=IT
```

**Query Parameters:**
- `skip` (int): Number of records to skip (pagination). Default: 0
- `limit` (int): Number of records to return. Default: 10, Max: 100
- `search` (string): Search term (searches title, description, company)
- `location` (string): Filter by location
- `category` (string): Filter by category (IT, FINANCE, MARKETING, HR, SALES, OPERATIONS, DESIGN, OTHER)

**Response (200 OK):**
```json
{
  "total": 150,
  "skip": 0,
  "limit": 10,
  "data": [
    {
      "id": 1,
      "title": "Senior React Developer",
      ...
    }
  ]
}
```

---

### Get Job Details
Retrieve detailed information about a specific job.

```http
GET /api/jobs/{job_id}
```

**Path Parameters:**
- `job_id` (int): The job listing ID

**Response (200 OK):** Full job object (see Featured Jobs for format)

**Errors:**
- `404`: Job not found

---

### Create Job (Admin)
Create a new job listing.

```http
POST /api/jobs/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "title": "Senior React Developer",
  "description": "We are seeking a talented React developer with...",
  "requirements": "5+ years React experience, strong JavaScript knowledge...",
  "company_name": "Tech Corp",
  "company_logo_url": "https://example.com/logo.png",
  "company_description": "Leading tech company founded in 2010...",
  "location": "San Francisco, CA",
  "job_type": "Full-time",
  "employment_type": "Permanent",
  "salary_min": 120000,
  "salary_max": 160000,
  "currency": "USD",
  "category": "IT",
  "experience_level": "SENIOR",
  "deadline": "2024-03-18T23:59:59",
  "is_featured": true
}
```

**Response (201 Created):** Created job object

---

### Update Job (Admin)
Update an existing job listing.

```http
PUT /api/jobs/{job_id}
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "title": "Senior React Developer",
  "salary_min": 130000,
  "salary_max": 170000,
  "is_active": false
}
```

All fields are optional.

**Response (200 OK):** Updated job object

---

## Application Endpoints

### Apply for Job
Submit an application for a job position.

```http
POST /api/applications/{job_id}
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "cover_letter": "I am very interested in this position because I have..."
}
```

**Path Parameters:**
- `job_id` (int): The job listing ID

**Request Body:**
- `cover_letter` (string, optional): Cover letter for the application

**Response (201 Created):**
```json
{
  "id": 1,
  "user_id": 1,
  "job_id": 1,
  "cover_letter": "I am very interested...",
  "resume_url": null,
  "status": "pending",
  "applied_date": "2024-02-18T15:30:00",
  "job": {
    "id": 1,
    "title": "Senior React Developer",
    ...
  },
  "created_at": "2024-02-18T15:30:00"
}
```

**Errors:**
- `400`: User already applied for this job, or profile not created
- `401`: Not authenticated
- `404`: Job not found

---

### Get My Applications
Retrieve all job applications by current user.

```http
GET /api/applications/my-applications?skip=0&limit=10
Authorization: Bearer {access_token}
```

**Query Parameters:**
- `skip` (int): Pagination offset. Default: 0
- `limit` (int): Records to return. Default: 10

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "job_id": 1,
    "status": "pending",
    "applied_date": "2024-02-18T15:30:00",
    "job": {
      "id": 1,
      "title": "Senior React Developer",
      ...
    }
  }
]
```

---

### Get Application Details
Retrieve specific application information.

```http
GET /api/applications/{app_id}
Authorization: Bearer {access_token}
```

**Path Parameters:**
- `app_id` (int): The application ID

**Response (200 OK):** Full application object

**Errors:**
- `404`: Application not found or not authorized to view

---

## Error Responses

All error responses follow this format:

```json
{
  "detail": "Error description"
}
```

### Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Not authorized for this resource |
| 404 | Not Found - Resource doesn't exist |
| 422 | Unprocessable Entity - Validation error |
| 500 | Internal Server Error |

---

## Data Types and Enums

### Job Categories
- `IT`
- `FINANCE`
- `MARKETING`
- `HR`
- `SALES`
- `OPERATIONS`
- `DESIGN`
- `OTHER`

### Job Experience Levels
- `ENTRY` - Entry Level
- `MID` - Mid Level
- `SENIOR` - Senior Level
- `DIRECTOR` - Director

### Application Status
- `pending` - Awaiting review
- `reviewing` - Under review
- `accepted` - Accepted
- `rejected` - Rejected

---

## Rate Limiting

Currently no rate limiting is implemented. For production:
- Implement per-user rate limits
- Use sliding window algorithm
- Return 429 Too Many Requests when exceeded

---

## Pagination

List endpoints support pagination:

```http
GET /api/endpoint?skip=0&limit=20
```

Response includes:
```json
{
  "total": 100,
  "skip": 0,
  "limit": 20,
  "data": [...]
}
```

Calculate total pages: `total / limit`
Next page: `skip + limit`

---

## Example Workflows

### Complete Job Application Flow

1. **Register**
   ```
   POST /api/auth/register
   ```

2. **Login**
   ```
   POST /api/auth/login
   ```

3. **Create Profile**
   ```
   POST /api/profile/create
   ```

4. **Search Jobs**
   ```
   GET /api/jobs/search?category=IT
   ```

5. **Get Job Details**
   ```
   GET /api/jobs/{job_id}
   ```

6. **Apply**
   ```
   POST /api/applications/{job_id}
   ```

7. **View Applications**
   ```
   GET /api/applications/my-applications
   ```

---

## Testing with cURL

```bash
# Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "testuser",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'

# Get featured jobs (no auth required)
curl http://localhost:8000/api/jobs/featured

# Get current user (auth required)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/auth/me
```

---

## API Documentation

Visit the interactive API documentation:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
