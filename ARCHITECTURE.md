# We-Job Architecture Documentation

## Clean Architecture Overview

The project implements **Clean Architecture** to ensure separation of concerns, testability, and maintainability.

```
┌─────────────────────────────────────────┐
│          API LAYER (Routers)            │
│  (HTTP Endpoints, Request/Response)     │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│      APPLICATION LAYER (Services)       │
│  (Business Logic, Use Cases)            │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│        DOMAIN LAYER (Models)            │
│  (Entities, Business Rules)             │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│    INFRASTRUCTURE LAYER                 │
│  (Database, Security, External APIs)    │
└─────────────────────────────────────────┘
```

## Layer Responsibilities

### 1. API Layer (`app/api/`)
**Responsibility**: HTTP interfaces and routing

Files:
- `auth.py`: Authentication endpoints
- `profile.py`: Profile management endpoints
- `jobs.py`: Job listing endpoints
- `applications.py`: Job application endpoints

**Key Points**:
- Validates HTTP requests
- Returns JSON responses
- Uses dependency injection for database sessions
- Contains authentication logic via decorators

Example:
```python
@router.post("/register", response_model=UserResponse)
def register(user_create: UserCreate, db: Session = Depends(get_db)):
    user_service = UserService(db)
    user = user_service.create_user(user_create)
    return user
```

### 2. Application Layer (`app/application/`)
**Responsibility**: Business logic and use cases

Files:
- `services.py`: Service classes implementing business rules

Services:
- `UserService`: User management
- `UserProfileService`: Profile management
- `JobService`: Job operations
- `JobApplicationService`: Application management

**Key Points**:
- Contains core business logic
- Unit testable
- Database-agnostic interfaces
- No HTTP concerns

Example:
```python
class UserService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_user(self, user_create: UserCreate) -> User:
        # Business logic here
        db_user = User(...)
        self.db.add(db_user)
        self.db.commit()
        return db_user
```

### 3. Domain Layer (`app/domain/`)
**Responsibility**: Business entities and validation

Files:
- `models.py`: SQLAlchemy ORM models
- `schemas.py`: Pydantic validation schemas

**Key Points**:
- Pure business entities
- No framework dependencies
- Validation rules
- Clear data contracts

Models:
- `User`: User account
- `UserProfile`: Extended user information
- `Job`: Job listing
- `JobApplication`: Application record

Schemas:
- DTO (Data Transfer Object) for API
- Request validation
- Response formatting

### 4. Infrastructure Layer (`app/infrastructure/`)
**Responsibility**: External integrations

Files:
- `security.py`: JWT tokens, password hashing
- `scheduler.py`: Background job scheduling

**Key Points**:
- Encapsulates external concerns
- Easily replaceable implementations
- Configuration management

## Data Flow Example: User Registration

```
User Input (Frontend)
    │
    ▼
┌─────────────────────────────────┐
│ API Layer (auth.py)             │
│ - Validate HTTP request         │
│ - Create UserService            │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ Application Layer (services.py) │
│ - UserService.create_user()     │
│ - Check if user exists          │
│ - Hash password                 │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ Infrastructure Layer            │
│ - SecurityService.hash()        │
│ - save to database              │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ Domain Layer                    │
│ - User entity created           │
└──────────────┬──────────────────┘
               │
               ▼
Response to Frontend
```

## Dependency Injection

The project uses dependency injection for flexibility and testability:

```python
def get_db():
    """Dependency for database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(authorization: str = Header(None)):
    """Dependency for authentication"""
    # Extract and validate token
    return user_id
```

Usage in routes:
```python
@router.get("/me")
def get_me(db: Session = Depends(get_db),
           user_id: int = Depends(get_current_user)):
    # get_db is injected
    # user_id is injected
    pass
```

## Error Handling

Errors are handled at each layer:

### API Layer
```python
if not user:
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="User not found"
    )
```

### Application Layer
```python
def create_profile(self, user_id: int, profile_create: ProfileCreate):
    existing = self.db.query(UserProfile).filter(...)first()
    if existing:
        raise ValueError("Profile already exists")
```

### Domain Layer
```python
# Validation via Pydantic schemas
class UserCreate(BaseModel):
    email: EmailStr  # Validates email format
    password: str = Field(..., min_length=8)  # Min length
```

## Database Models Relationships

```
User (1) ──── (1) UserProfile
│
├──── (1..N) JobApplication
│     │
│     └──── (N) Job (1)
│
└──── (1..N) Job
```

SQL Relations:
```postgresql
-- Users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR UNIQUE NOT NULL,
    username VARCHAR UNIQUE NOT NULL,
    hashed_password VARCHAR NOT NULL,
    ...
);

-- User Profiles (One-to-One with Users)
CREATE TABLE user_profiles (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    ...
);

-- Jobs
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    title VARCHAR NOT NULL,
    company_name VARCHAR NOT NULL,
    ...
);

-- Job Applications (Many-to-Many join)
CREATE TABLE job_applications (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    job_id INT REFERENCES jobs(id) ON DELETE CASCADE,
    ...
);
```

## Service Pattern Example

### User Service Pattern
```python
class UserService:
    def __init__(self, db: Session):
        self.db = db  # Injected dependency
        self.security = SecurityService()  # Composed service
    
    def create_user(self, user_create: UserCreate) -> User:
        # Check business rule
        if self.get_user_by_email(user_create.email):
            raise ValueError("Email already registered")
        
        # Execute use case
        hashed_pwd = self.security.hash_password(user_create.password)
        user = User(
            email=user_create.email,
            hashed_password=hashed_pwd,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
```

## Frontend Architecture

### Component Structure
```
App (Root)
├── Header (Navigation)
├── Main Routes
│   ├── HomePage
│   ├── LoginPage
│   ├── RegisterPage
│   ├── JobsPage
│   │   └── JobCard (Reusable)
│   ├── JobDetailsPage
│   ├── CreateProfilePage
│   └── ApplicationsPage
└── Toast Notification Container
```

### State Management (Zustand)

Stores in `src/stores/index.js`:
```javascript
// Auth Store
const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => set({ user, token, isAuthenticated: true }),
  logout: () => set({ user: null, token: null, isAuthenticated: false }),
}))

// Job Store
const useJobStore = create((set) => ({
  jobs: [],
  setJobs: (jobs) => set({ jobs }),
}))
```

### API Client with Interceptors
```javascript
// Auto-inject token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
    }
  }
)
```

## Testing Strategy

### Unit Tests (Services)
```python
def test_create_user():
    # Arrange
    db = MockDatabase()
    service = UserService(db)
    
    # Act
    user = service.create_user(UserCreate(...))
    
    # Assert
    assert user.email == "test@example.com"
    assert db.add.called
```

### Integration Tests (API)
```python
def test_register_endpoint(client):
    response = client.post("/api/auth/register", json={
        "email": "test@example.com",
        "username": "testuser",
        "password": "testpass123"
    })
    assert response.status_code == 201
```

## Performance Considerations

### Database
- Indexes on frequently queried columns
- Connection pooling with NullPool
- Query optimization with selective loads

### API
- Pagination for list endpoints
- Caching headers
- Gzip compression

### Frontend
- Route-based code splitting
- Component lazy loading
- Image optimization
- Bundle size monitoring

## Security Architecture

### Authentication Flow
```
1. User provides credentials
   │
   ▼
2. Password verified against bcrypt hash
   │
   ▼
3. JWT token generated (exp: 30 mins)
   │
   ▼
4. Token stored in localStorage
   │
   ▼
5. Token included in Authorization header
   │
   ▼
6. Backend validates token with secret key
```

### CORS Configuration
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Extensibility

### Adding a New Feature

1. **Define Domain Entity** (`domain/models.py`)
```python
class Review(Base):
    __tablename__ = "reviews"
    id = Column(Integer, primary_key=True)
    job_id = Column(Integer, ForeignKey("jobs.id"))
    rating = Column(Integer)
```

2. **Create Schema** (`domain/schemas.py`)
```python
class ReviewCreate(BaseModel):
    job_id: int
    rating: int = Field(ge=1, le=5)
```

3. **Implement Service** (`application/services.py`)
```python
class ReviewService:
    def create_review(self, review_create: ReviewCreate):
        # Business logic
        pass
```

4. **Add Routes** (`api/reviews.py`)
```python
@router.post("/{job_id}/reviews")
def create_review(job_id: int, review: ReviewCreate, db=Depends(get_db)):
    service = ReviewService(db)
    return service.create_review(review)
```

5. **Include Routers** (`main.py`)
```python
app.include_router(reviews.router)
```

## Best Practices

✅ **DO:**
- Keep layers independent
- Use dependency injection
- Handle errors gracefully
- Validate input at boundaries
- Write testable services
- Use meaningful names
- Follow PEP 8 (Python)
- Document complex logic

❌ **DON'T:**
- Mix concerns between layers
- Create circular dependencies
- Expose database queries to API
- Trust user input
- Ignore error handling
- Create giant classes/functions
- Use magic numbers
- Leave code undocumented

## Diagram: Full Request-Response Cycle

```
FRONTEND                    BACKEND
┌──────┐                 ┌──────────┐
│React │                 │ FastAPI  │
│App   │                 │ Server   │
└──┬───┘                 └────┬─────┘
   │                          │
   │ 1. User clicks "Login"   │
   │──────────────────────────►
   │                          │
   │                     2. HTTP POST
   │                        /api/auth/login
   │                          │
   │                     3. Route handler
   │                        (API Layer)
   │                          │
   │                     4. Call Service
   │                        (App Layer)
   │                          │
   │                     5. Query Database
   │                        (Infrastructure)
   │                          │
   │                     6. Return User
   │                        (Domain)
   │                          │
   │                     7. Generate JWT
   │                        (Infrastructure)
   │                          │
   │ 8. Return token          │
   │◄──────────────────────────
   │                          │
   │ 9. Store token & setState
   │                          │
   │ 10. Redirect to /jobs     │
   │                          │
   └──────────────────────────┘
```

---

For implementation patterns and specific examples, see the codebase comments and docstrings.
