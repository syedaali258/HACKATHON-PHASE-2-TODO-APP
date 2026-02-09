# Technology Research & Decisions
## Modern Todo Web Application

**Document Version:** 1.0
**Last Updated:** 2026-02-09
**Status:** Final Recommendations

---

## Executive Summary

This document provides comprehensive research and technology decisions for building a modern multi-user todo web application. Each section addresses a critical architectural decision with clear recommendations, rationale, and implementation guidance.

---

## 1. Better Auth Integration with Next.js App Router

### Decision
Use Better Auth with **httpOnly cookies** for JWT token storage, configured with Next.js middleware for route protection.

### Rationale
- **Security First**: httpOnly cookies prevent XSS attacks by making tokens inaccessible to JavaScript
- **CSRF Protection**: Better Auth includes built-in CSRF protection when using cookies
- **Automatic Token Refresh**: Cookie-based approach simplifies token refresh flows
- **SSR Compatibility**: Works seamlessly with Next.js App Router's server components

### Alternatives Considered

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **httpOnly Cookies** | XSS-safe, auto-sent with requests, SSR-friendly | Requires CSRF protection, domain-specific | ✅ **Selected** |
| **localStorage** | Simple implementation, works cross-domain | Vulnerable to XSS, no SSR support | ❌ Rejected |
| **sessionStorage** | Tab-isolated, cleared on close | Lost on refresh, no SSR support | ❌ Rejected |

### Implementation Notes

**Better Auth Configuration:**
```typescript
// lib/auth.ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  database: {
    provider: "postgresql",
    url: process.env.DATABASE_URL,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },
  jwt: {
    enabled: true,
    expiresIn: "7d",
    issuer: process.env.JWT_ISSUER,
    secret: process.env.JWT_SECRET,
  },
  cookies: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
  },
});
```

**Next.js Middleware for Route Protection:**
```typescript
// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/todos/:path*"],
};
```

**Key Configuration Points:**
- Set `secure: true` in production to enforce HTTPS
- Use `sameSite: "lax"` for CSRF protection while allowing top-level navigation
- Configure cookie maxAge to balance security and UX (recommended: 7 days)
- Store JWT secret in environment variables, never in code

---

## 2. FastAPI JWT Verification

### Decision
Use **python-jose** with FastAPI dependency injection for JWT verification and user extraction.

### Rationale
- **FastAPI Native**: python-jose is the recommended library in FastAPI documentation
- **Comprehensive**: Supports multiple JWT algorithms (RS256, HS256, ES256)
- **Type Safety**: Works well with Pydantic models for token payload validation
- **Active Maintenance**: Well-maintained with regular security updates

### Alternatives Considered

| Library | Pros | Cons | Verdict |
|---------|------|------|---------|
| **python-jose** | FastAPI recommended, full JWT spec support | Slightly heavier dependency | ✅ **Selected** |
| **PyJWT** | Lightweight, widely used | Less FastAPI integration examples | ❌ Alternative |
| **authlib** | Full OAuth suite | Overkill for simple JWT verification | ❌ Too complex |

### Implementation Notes

**JWT Verification Dependency:**
```python
# app/dependencies/auth.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from typing import Optional
import os

security = HTTPBearer()

SECRET_KEY = os.getenv("JWT_SECRET")
ALGORITHM = "HS256"

class TokenPayload:
    def __init__(self, user_id: str, email: str):
        self.user_id = user_id
        self.email = email

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> TokenPayload:
    """
    Dependency to extract and verify JWT token from Authorization header.
    Returns user_id from token claims.
    """
    token = credentials.credentials

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        email: str = payload.get("email")

        if user_id is None:
            raise credentials_exception

        return TokenPayload(user_id=user_id, email=email)

    except JWTError:
        raise credentials_exception
```

**Usage in Endpoints:**
```python
# app/routers/todos.py
from fastapi import APIRouter, Depends
from app.dependencies.auth import get_current_user, TokenPayload

router = APIRouter()

@router.get("/todos")
async def get_todos(
    current_user: TokenPayload = Depends(get_current_user)
):
    """Get all todos for the authenticated user."""
    # current_user.user_id is automatically available
    todos = await get_user_todos(current_user.user_id)
    return todos
```

**Installation:**
```bash
pip install python-jose[cryptography]
```

**Key Implementation Points:**
- Use `HTTPBearer` for automatic Authorization header parsing
- Store JWT secret in environment variables
- Use `sub` (subject) claim for user_id as per JWT standard
- Return 401 Unauthorized for invalid/expired tokens
- Consider adding token expiration validation

---

## 3. SQLModel with Neon PostgreSQL

### Decision
Use **SQLModel with async support** via SQLAlchemy's asyncpg driver for Neon Serverless PostgreSQL.

### Rationale
- **Type Safety**: SQLModel combines Pydantic and SQLAlchemy for full type checking
- **Async Performance**: Neon works best with async connections for serverless environments
- **Connection Pooling**: asyncpg provides efficient connection pooling
- **Serverless Optimized**: Neon's serverless architecture benefits from async operations

### Alternatives Considered

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **SQLModel + asyncpg** | Type-safe, async, modern | Requires async/await everywhere | ✅ **Selected** |
| **SQLModel + psycopg2** | Simpler sync code | Poor serverless performance | ❌ Not optimal |
| **Raw asyncpg** | Maximum performance | No ORM benefits, more boilerplate | ❌ Too low-level |

### Implementation Notes

**Connection String Format:**
```python
# Neon PostgreSQL connection string
DATABASE_URL = "postgresql+asyncpg://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require"
```

**Database Configuration:**
```python
# app/database.py
from sqlmodel import SQLModel
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
import os

DATABASE_URL = os.getenv("DATABASE_URL")

# Create async engine
engine = create_async_engine(
    DATABASE_URL,
    echo=True,  # Set to False in production
    future=True,
    pool_pre_ping=True,  # Verify connections before using
    pool_size=5,  # Adjust based on Neon plan
    max_overflow=10,
)

# Create async session factory
async_session = sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)

async def get_session() -> AsyncSession:
    """Dependency for getting database sessions."""
    async with async_session() as session:
        yield session

async def init_db():
    """Initialize database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
```

**User-Filtered Queries:**
```python
# app/models/todo.py
from sqlmodel import SQLModel, Field, select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from datetime import datetime

class Todo(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)  # Indexed for fast filtering
    title: str
    completed: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Query with user_id filtering
async def get_user_todos(session: AsyncSession, user_id: str):
    statement = select(Todo).where(Todo.user_id == user_id)
    result = await session.execute(statement)
    return result.scalars().all()
```

**Key Implementation Points:**
- Always use `postgresql+asyncpg://` prefix for async connections
- Add `?sslmode=require` to connection string for Neon
- Set `pool_pre_ping=True` to handle serverless connection drops
- Index `user_id` column for fast filtering
- Use `expire_on_commit=False` to prevent lazy-loading issues
- Configure pool_size based on Neon plan limits (5-10 for free tier)

---

## 4. Password Hashing

### Decision
Use **passlib with bcrypt** algorithm for password hashing.

### Rationale
- **Industry Standard**: bcrypt is battle-tested and widely recommended
- **Adaptive Cost**: Can increase rounds as hardware improves
- **Salt Included**: Automatically generates and stores salt with hash
- **FastAPI Compatible**: passlib integrates seamlessly with FastAPI

### Alternatives Considered

| Algorithm | Pros | Cons | Verdict |
|-----------|------|------|---------|
| **bcrypt** | Proven, adaptive, built-in salt | Slower than Argon2 | ✅ **Selected** |
| **Argon2** | Modern, memory-hard, fastest | Requires C library, less proven | ⚠️ Good alternative |
| **PBKDF2** | NIST approved, simple | Vulnerable to GPU attacks | ❌ Less secure |
| **scrypt** | Memory-hard | Complex tuning, less support | ❌ Harder to configure |

### Implementation Notes

**Installation:**
```bash
pip install passlib[bcrypt]
```

**Password Hashing Utility:**
```python
# app/utils/security.py
from passlib.context import CryptContext

# Configure password hashing
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
    bcrypt__rounds=12,  # Cost factor (10-14 recommended)
)

def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)
```

**Usage in Authentication:**
```python
# app/routers/auth.py
from app.utils.security import hash_password, verify_password

# During registration
hashed_password = hash_password(user_password)
new_user = User(email=email, password_hash=hashed_password)

# During login
if not verify_password(provided_password, user.password_hash):
    raise HTTPException(status_code=401, detail="Invalid credentials")
```

**Salt Rounds and Performance:**

| Rounds | Time per Hash | Security Level | Recommendation |
|--------|---------------|----------------|----------------|
| 10 | ~100ms | Minimum | Development only |
| 12 | ~400ms | Good | ✅ **Production** |
| 14 | ~1.6s | Excellent | High-security apps |
| 16 | ~6.4s | Maximum | Too slow for web |

**Key Implementation Points:**
- Use **12 rounds** for production (good balance of security and performance)
- Never store plain passwords in database
- Use `deprecated="auto"` to allow future algorithm upgrades
- Hash passwords before storing, verify during login
- Consider rate limiting login attempts to prevent brute force

---

## 5. Real-time UI Updates

### Decision
Use **React optimistic updates** with **react-hot-toast** for notifications in Next.js App Router.

### Rationale
- **Instant Feedback**: Optimistic updates provide immediate UI response
- **Better UX**: Users don't wait for server confirmation for common actions
- **Error Recovery**: Can rollback on failure with clear error messages
- **App Router Compatible**: Works seamlessly with Next.js 13+ Server Actions

### Alternatives Considered

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Optimistic Updates + Toast** | Best UX, instant feedback | Requires rollback logic | ✅ **Selected** |
| **Loading States Only** | Simple, no rollback needed | Slower perceived performance | ❌ Poor UX |
| **WebSockets** | True real-time | Overkill for single-user todos | ❌ Too complex |
| **Polling** | Simple implementation | Inefficient, delayed updates | ❌ Wasteful |

### Implementation Notes

**Installation:**
```bash
npm install react-hot-toast
```

**Toast Provider Setup:**
```typescript
// app/layout.tsx
import { Toaster } from 'react-hot-toast';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 2000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
```

**Optimistic Update Pattern:**
```typescript
// app/components/TodoList.tsx
'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

export function TodoList({ initialTodos }) {
  const [todos, setTodos] = useState(initialTodos);

  const toggleTodo = async (todoId: string) => {
    // 1. Optimistically update UI
    const previousTodos = [...todos];
    setTodos(todos.map(todo =>
      todo.id === todoId
        ? { ...todo, completed: !todo.completed }
        : todo
    ));

    try {
      // 2. Send request to server
      const response = await fetch(`/api/todos/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completed: !todos.find(t => t.id === todoId)?.completed
        }),
      });

      if (!response.ok) throw new Error('Failed to update todo');

      // 3. Show success feedback
      toast.success('Todo updated');

    } catch (error) {
      // 4. Rollback on error
      setTodos(previousTodos);
      toast.error('Failed to update todo. Please try again.');
    }
  };

  return (
    <div>
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={() => toggleTodo(todo.id)}
        />
      ))}
    </div>
  );
}
```

**Loading States Pattern:**
```typescript
// For operations that can't be optimistic (create, delete)
const [isCreating, setIsCreating] = useState(false);

const createTodo = async (title: string) => {
  setIsCreating(true);

  try {
    const response = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) throw new Error('Failed to create todo');

    const newTodo = await response.json();
    setTodos([...todos, newTodo]);
    toast.success('Todo created');

  } catch (error) {
    toast.error('Failed to create todo');
  } finally {
    setIsCreating(false);
  }
};
```

**Key Implementation Points:**
- Use optimistic updates for **toggle/update** operations
- Use loading states for **create/delete** operations
- Always store previous state for rollback
- Show success toasts briefly (2s), error toasts longer (4s)
- Position toasts consistently (top-right recommended)
- Use semantic colors (green for success, red for error)

---

## 6. Error Handling Patterns

### Decision
Implement **standardized error responses** with FastAPI exception handlers and Pydantic validation.

### Rationale
- **Consistency**: Uniform error format across all endpoints
- **Type Safety**: Pydantic validates request/response schemas automatically
- **Developer Experience**: Clear error messages aid debugging
- **Client Handling**: Predictable format simplifies frontend error handling

### Alternatives Considered

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Standard Error Format** | Consistent, predictable | Requires setup | ✅ **Selected** |
| **HTTP Status Only** | Simple | No error details | ❌ Insufficient |
| **Custom per Endpoint** | Flexible | Inconsistent, hard to maintain | ❌ Unmaintainable |

### Implementation Notes

**Standard Error Response Format:**
```python
# app/models/errors.py
from pydantic import BaseModel
from typing import Optional, List

class ErrorDetail(BaseModel):
    field: Optional[str] = None
    message: str
    code: str

class ErrorResponse(BaseModel):
    error: str
    message: str
    details: Optional[List[ErrorDetail]] = None
    status_code: int
```

**Global Exception Handlers:**
```python
# app/main.py
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError

app = FastAPI()

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle Pydantic validation errors."""
    details = []
    for error in exc.errors():
        details.append({
            "field": ".".join(str(x) for x in error["loc"]),
            "message": error["msg"],
            "code": error["type"],
        })

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "Validation Error",
            "message": "Invalid request data",
            "details": details,
            "status_code": 422,
        }
    )

@app.exception_handler(IntegrityError)
async def integrity_exception_handler(request: Request, exc: IntegrityError):
    """Handle database integrity errors (e.g., duplicate email)."""
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={
            "error": "Conflict",
            "message": "Resource already exists",
            "status_code": 409,
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Catch-all handler for unexpected errors."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred",
            "status_code": 500,
        }
    )
```

**Custom HTTP Exceptions:**
```python
# app/exceptions.py
from fastapi import HTTPException, status

class TodoNotFoundError(HTTPException):
    def __init__(self, todo_id: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": "Not Found",
                "message": f"Todo with id {todo_id} not found",
                "status_code": 404,
            }
        )

class UnauthorizedAccessError(HTTPException):
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "error": "Forbidden",
                "message": "You don't have permission to access this resource",
                "status_code": 403,
            }
        )
```

**Frontend Error Handling:**
```typescript
// lib/api.ts
export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new ApiError(
      error.message || 'An error occurred',
      error.status_code,
      error.details
    );
  }

  return response.json();
}

class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: any[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
```

**HTTP Status Code Standards:**

| Status Code | Use Case | Example |
|-------------|----------|---------|
| 200 OK | Successful GET, PUT, PATCH | Get todos, Update todo |
| 201 Created | Successful POST | Create todo |
| 204 No Content | Successful DELETE | Delete todo |
| 400 Bad Request | Invalid request format | Malformed JSON |
| 401 Unauthorized | Missing/invalid auth | No token provided |
| 403 Forbidden | Valid auth, no permission | Access other user's todo |
| 404 Not Found | Resource doesn't exist | Todo ID not found |
| 409 Conflict | Resource conflict | Duplicate email |
| 422 Unprocessable Entity | Validation error | Invalid email format |
| 500 Internal Server Error | Server error | Database connection failed |

**Key Implementation Points:**
- Use consistent error response format across all endpoints
- Include field-level details for validation errors
- Map database errors to appropriate HTTP status codes
- Never expose internal error details in production
- Log all errors server-side for debugging
- Use semantic HTTP status codes correctly

---

## 7. Deployment Strategy

### Decision
Deploy **Next.js frontend on Vercel** and **FastAPI backend on Railway** with Neon PostgreSQL.

### Rationale
- **Vercel for Next.js**: Built by Next.js creators, zero-config deployment, excellent DX
- **Railway for FastAPI**: Simple Python deployment, automatic HTTPS, good free tier
- **Neon PostgreSQL**: Serverless, auto-scaling, generous free tier, no connection limits
- **Separation of Concerns**: Frontend and backend can scale independently

### Alternatives Considered

**Frontend Deployment:**

| Platform | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Vercel** | Next.js optimized, edge functions, preview deploys | Limited backend support | ✅ **Selected** |
| **Netlify** | Good DX, similar features | Less Next.js optimization | ⚠️ Alternative |
| **AWS Amplify** | AWS integration | More complex setup | ❌ Overkill |

**Backend Deployment:**

| Platform | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Railway** | Simple, auto-deploy, good free tier | Newer platform | ✅ **Selected** |
| **Render** | Mature, reliable, free tier | Slower cold starts | ⚠️ Good alternative |
| **Fly.io** | Edge deployment, fast | More complex config | ❌ Unnecessary complexity |
| **Heroku** | Mature, well-documented | No free tier anymore | ❌ Costly |

### Implementation Notes

**Vercel Deployment (Next.js):**

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Configure vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "env": {
    "NEXT_PUBLIC_API_URL": "@api-url",
    "JWT_SECRET": "@jwt-secret"
  }
}
```

3. **Environment Variables:**
```bash
# Add via Vercel Dashboard or CLI
vercel env add NEXT_PUBLIC_API_URL production
vercel env add JWT_SECRET production
```

4. **Deploy:**
```bash
vercel --prod
```

**Railway Deployment (FastAPI):**

1. **Create railway.json:**
```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "uvicorn app.main:app --host 0.0.0.0 --port $PORT",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

2. **Create Procfile (alternative):**
```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

3. **Environment Variables (Railway Dashboard):**
```
DATABASE_URL=postgresql://...neon.tech/...
JWT_SECRET=your-secret-key
CORS_ORIGINS=https://your-app.vercel.app
```

4. **Deploy:**
```bash
# Connect GitHub repo to Railway
# Automatic deployment on push to main
```

**Neon PostgreSQL Setup:**

1. **Create Database:**
   - Sign up at neon.tech
   - Create new project
   - Copy connection string

2. **Connection String Format:**
```
postgresql://user:password@ep-xxx-xxx.region.aws.neon.tech/dbname?sslmode=require
```

3. **Add to Environment Variables:**
   - Railway: Add `DATABASE_URL`
   - Vercel: Not needed (backend handles DB)

**CORS Configuration:**
```python
# app/main.py
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI()

# Configure CORS for production
origins = os.getenv("CORS_ORIGINS", "").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # ["https://your-app.vercel.app"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Environment Variable Management:**

| Variable | Vercel (Frontend) | Railway (Backend) | Neon (Database) |
|----------|-------------------|-------------------|-----------------|
| `NEXT_PUBLIC_API_URL` | ✅ (Railway URL) | ❌ | ❌ |
| `JWT_SECRET` | ✅ (for verification) | ✅ (for signing) | ❌ |
| `DATABASE_URL` | ❌ | ✅ (Neon connection) | ✅ (Generated) |
| `CORS_ORIGINS` | ❌ | ✅ (Vercel URL) | ❌ |

**Deployment Checklist:**

- [ ] Set all environment variables in respective platforms
- [ ] Configure CORS to allow frontend domain
- [ ] Enable HTTPS (automatic on Vercel/Railway)
- [ ] Set up automatic deployments from Git
- [ ] Configure preview deployments for PRs (Vercel)
- [ ] Set up database migrations strategy
- [ ] Configure logging and monitoring
- [ ] Test authentication flow end-to-end
- [ ] Verify API endpoints are accessible
- [ ] Check database connection pooling

**Key Implementation Points:**
- Use environment variables for all secrets and URLs
- Never commit `.env` files to Git
- Configure CORS properly to allow frontend domain
- Use HTTPS in production (automatic on both platforms)
- Set up preview deployments for testing
- Monitor cold start times and optimize if needed
- Use connection pooling for database efficiency
- Set up health check endpoints for monitoring

---

## Summary of Key Decisions

| Area | Decision | Primary Rationale |
|------|----------|-------------------|
| **Auth Storage** | httpOnly Cookies | XSS protection, SSR compatibility |
| **JWT Library** | python-jose | FastAPI recommended, comprehensive |
| **Database** | SQLModel + asyncpg | Type-safe, async, serverless-optimized |
| **Password Hash** | passlib + bcrypt | Industry standard, adaptive cost |
| **UI Updates** | Optimistic + Toast | Best UX, instant feedback |
| **Error Format** | Standardized JSON | Consistency, predictability |
| **Frontend Deploy** | Vercel | Next.js optimized, zero-config |
| **Backend Deploy** | Railway | Simple Python deployment, free tier |

---

## Next Steps

1. **Review & Approve**: Stakeholders review and approve technology decisions
2. **Environment Setup**: Create accounts on Vercel, Railway, and Neon
3. **Initial Configuration**: Set up projects and configure environment variables
4. **Implementation**: Begin development following these architectural decisions
5. **Testing**: Validate each integration point as implemented
6. **Deployment**: Deploy to production following deployment strategy

---

## References & Documentation

- [Better Auth Documentation](https://better-auth.com)
- [FastAPI Security Guide](https://fastapi.tiangolo.com/tutorial/security/)
- [SQLModel Documentation](https://sqlmodel.tiangolo.com)
- [Neon PostgreSQL Docs](https://neon.tech/docs)
- [Next.js App Router Guide](https://nextjs.org/docs/app)
- [Railway Deployment Guide](https://docs.railway.app)
- [Vercel Deployment Docs](https://vercel.com/docs)

---

**Document Status:** Ready for Implementation
**Approval Required:** Yes
**Last Review:** 2026-02-09
