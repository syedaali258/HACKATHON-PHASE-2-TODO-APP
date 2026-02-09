# Implementation Plan: Modern Todo Web Application

**Branch**: `001-modern-todo-webapp` | **Date**: 2026-02-09 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-modern-todo-webapp/spec.md`

## Summary

Build a modern, professional multi-user Todo web application with secure authentication, real-time UI updates, and delightful user experience. The application enables users to create accounts, manage personal todo lists with CRUD operations, toggle completion status, and filter todos by status. The system enforces strict data isolation between users and provides a responsive, card-based interface suitable for hackathon demonstration.

**Technical Approach**: Full-stack web application with Next.js frontend (App Router) consuming a Python FastAPI backend via RESTful APIs. Authentication via Better Auth with JWT tokens. Data persistence in Neon Serverless PostgreSQL with SQLModel ORM. All API endpoints protected with JWT verification middleware ensuring user data isolation at the query level.

## Technical Context

**Language/Version**:
- Frontend: TypeScript with Next.js 16+ (App Router)
- Backend: Python 3.11+

**Primary Dependencies**:
- Frontend: Next.js 16+, React 18+, Tailwind CSS, Better Auth client
- Backend: FastAPI, SQLModel, Pydantic v2, python-jose (JWT), passlib (password hashing)
- Database: Neon Serverless PostgreSQL driver (asyncpg)

**Storage**: Neon Serverless PostgreSQL with SQLModel ORM, connection pooling enabled

**Testing**:
- Frontend: Jest + React Testing Library (component tests)
- Backend: pytest + httpx (API endpoint tests)
- E2E: Playwright (optional, for critical user flows)

**Target Platform**:
- Frontend: Modern web browsers (Chrome, Firefox, Safari, Edge - last 2 versions)
- Backend: Python runtime (serverless-compatible)
- Deployment: Vercel (frontend), Railway/Render (backend), Neon (database)

**Project Type**: Web application (frontend + backend separation)

**Performance Goals**:
- Page load: <3 seconds on standard broadband
- API response: <2 seconds for CRUD operations
- UI updates: <200ms perceived latency
- Concurrent users: Support 100+ simultaneous users
- Database queries: <100ms for single-user todo list retrieval

**Constraints**:
- No manual coding - all implementation via Claude Code prompts
- JWT tokens must expire (recommended: 1 hour access, 7 days refresh)
- All API endpoints require authentication (no public endpoints except auth)
- Character limits: 200 chars (title), 2000 chars (description)
- Session duration: 24 hours inactivity timeout
- No offline functionality or local storage

**Scale/Scope**:
- Expected users: 100-1000 users (hackathon demo scale)
- Todos per user: 10-100 typical, up to 500 maximum
- API endpoints: ~8-10 endpoints (auth + CRUD)
- Frontend pages: 3 pages (signin, signup, dashboard)
- Database tables: 2 tables (users, todos)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Spec-Driven Development ✅ PASS
- ✅ Feature specification exists at `specs/001-modern-todo-webapp/spec.md`
- ✅ All functionality derived from spec requirements (22 functional requirements)
- ✅ Implementation follows workflow: Spec → Plan → Tasks → Implementation
- ✅ No undocumented behavior planned

### Principle II: Security-First Architecture ✅ PASS
- ✅ JWT authentication enforced on all API endpoints (except auth endpoints)
- ✅ JWT verification using shared secret (`BETTER_AUTH_SECRET`)
- ✅ User identity derived from JWT claims only
- ✅ Task ownership enforced at database query level (WHERE user_id = ?)
- ✅ Unauthorized requests return HTTP 401
- ✅ No cross-user data access permitted

### Principle III: Technology Stack Compliance ✅ PASS
- ✅ Frontend: Next.js 16+ (App Router only)
- ✅ Backend: Python FastAPI
- ✅ ORM: SQLModel
- ✅ Database: Neon Serverless PostgreSQL
- ✅ Authentication: Better Auth (JWT-based)
- ✅ Spec Tooling: Claude Code + Spec-Kit Plus

### Principle IV: API Contract Enforcement ✅ PASS
- ✅ RESTful API endpoints with standard HTTP semantics
- ✅ API contracts will be documented in `specs/001-modern-todo-webapp/contracts/`
- ✅ Frontend consumes backend only via authenticated API calls
- ✅ No direct database access from frontend
- ✅ CRUD operations scoped to authenticated user's data
- ✅ Error responses use appropriate HTTP status codes

### Principle V: Data Isolation & Multi-Tenancy ✅ PASS
- ✅ Persistent storage in Neon PostgreSQL
- ✅ Database schema includes user_id foreign keys
- ✅ All queries filter by authenticated user's ID
- ✅ No hardcoded user IDs or mock authentication
- ✅ Data models include user ownership fields

### Principle VI: Deterministic & Reproducible Builds ✅ PASS
- ✅ Following Agentic Dev Stack: Spec → Plan → Tasks → Implementation
- ✅ PHR will be created for this planning session
- ✅ ADRs will be suggested for significant architectural decisions
- ✅ No manual file edits outside Claude Code workflow
- ✅ All changes traceable to prompts

**Gate Status**: ✅ ALL CHECKS PASSED - Proceeding to Phase 0 Research

## Project Structure

### Documentation (this feature)

```text
specs/001-modern-todo-webapp/
├── spec.md              # Feature specification (completed)
├── plan.md              # This file (in progress)
├── research.md          # Phase 0 output (to be created)
├── data-model.md        # Phase 1 output (to be created)
├── quickstart.md        # Phase 1 output (to be created)
├── contracts/           # Phase 1 output (to be created)
│   ├── auth-api.yaml    # Authentication endpoints
│   └── todos-api.yaml   # Todo CRUD endpoints
├── checklists/          # Quality validation
│   └── requirements.md  # Spec quality checklist (completed)
└── tasks.md             # Phase 2 output (created by /sp.tasks command)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── main.py                 # FastAPI application entry point
│   ├── config.py               # Environment configuration
│   ├── database.py             # Database connection and session management
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py             # User SQLModel
│   │   └── todo.py             # Todo SQLModel
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── auth.py             # Auth request/response schemas
│   │   └── todo.py             # Todo request/response schemas
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py     # Authentication logic
│   │   └── todo_service.py     # Todo business logic
│   ├── middleware/
│   │   ├── __init__.py
│   │   └── auth_middleware.py  # JWT verification middleware
│   └── api/
│       ├── __init__.py
│       ├── auth.py             # Auth endpoints
│       └── todos.py            # Todo CRUD endpoints
├── tests/
│   ├── __init__.py
│   ├── conftest.py             # Pytest fixtures
│   ├── test_auth.py            # Auth endpoint tests
│   └── test_todos.py           # Todo endpoint tests
├── requirements.txt            # Python dependencies
├── .env.example                # Environment variables template
└── README.md                   # Backend setup instructions

frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Landing/redirect page
│   │   ├── signin/
│   │   │   └── page.tsx        # Sign in page
│   │   ├── signup/
│   │   │   └── page.tsx        # Sign up page
│   │   └── dashboard/
│   │       └── page.tsx        # Todo dashboard (protected)
│   ├── components/
│   │   ├── auth/
│   │   │   ├── SignInForm.tsx  # Sign in form component
│   │   │   └── SignUpForm.tsx  # Sign up form component
│   │   ├── todos/
│   │   │   ├── TodoCard.tsx    # Individual todo card
│   │   │   ├── TodoList.tsx    # Todo list container
│   │   │   ├── TodoForm.tsx    # Create/edit todo form
│   │   │   └── TodoFilters.tsx # Filter buttons (All/Completed/Pending)
│   │   ├── layout/
│   │   │   └── Navbar.tsx      # Navigation bar with logout
│   │   └── ui/
│   │       ├── Button.tsx      # Reusable button component
│   │       ├── Input.tsx       # Reusable input component
│   │       └── Toast.tsx       # Toast notification component
│   ├── lib/
│   │   ├── api.ts              # API client with auth headers
│   │   ├── auth.ts             # Better Auth client configuration
│   │   └── types.ts            # TypeScript type definitions
│   └── middleware.ts           # Next.js middleware for route protection
├── tests/
│   ├── components/
│   │   └── TodoCard.test.tsx   # Component tests
│   └── integration/
│       └── auth-flow.test.tsx  # Integration tests
├── public/                     # Static assets
├── package.json                # Node dependencies
├── tsconfig.json               # TypeScript configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── next.config.js              # Next.js configuration
├── .env.local.example          # Environment variables template
└── README.md                   # Frontend setup instructions
```

**Structure Decision**: Selected Option 2 (Web application) with separate `backend/` and `frontend/` directories. This structure supports:
- Independent deployment of frontend (Vercel) and backend (Railway/Render)
- Clear separation of concerns between presentation and business logic
- Parallel development of frontend and backend teams
- Technology-specific tooling and dependencies isolated per layer
- Aligns with constitution requirement for API-based communication

## Complexity Tracking

> **No violations detected** - All constitution principles satisfied without exceptions.

## Phase 0: Research & Technology Decisions

**Status**: To be completed in `research.md`

### Research Tasks

1. **Better Auth Integration with Next.js App Router**
   - Research: How to configure Better Auth for JWT token issuance
   - Research: Best practices for storing JWT tokens in Next.js (httpOnly cookies vs localStorage)
   - Research: How to implement Next.js middleware for route protection with Better Auth

2. **FastAPI JWT Verification**
   - Research: Best library for JWT verification in FastAPI (python-jose vs PyJWT)
   - Research: How to create dependency injection for JWT verification
   - Research: How to extract user ID from JWT claims in FastAPI endpoints

3. **SQLModel with Neon PostgreSQL**
   - Research: Connection string format for Neon Serverless PostgreSQL
   - Research: Best practices for async database operations with SQLModel
   - Research: How to implement user_id filtering in SQLModel queries

4. **Password Hashing**
   - Research: Best library for password hashing in Python (passlib vs bcrypt)
   - Research: Recommended hashing algorithm (bcrypt vs Argon2)
   - Research: Salt rounds and performance considerations

5. **Real-time UI Updates**
   - Research: Best approach for optimistic UI updates in React
   - Research: How to handle loading states during API calls
   - Research: Toast notification libraries compatible with Next.js App Router

6. **Error Handling Patterns**
   - Research: Standard error response format for RESTful APIs
   - Research: How to handle validation errors in FastAPI with Pydantic
   - Research: Frontend error handling patterns for API failures

7. **Deployment Strategy**
   - Research: Vercel deployment for Next.js App Router
   - Research: Railway vs Render for FastAPI deployment
   - Research: Environment variable management across platforms

**Output**: All research findings will be consolidated in `research.md` with decisions, rationale, and alternatives considered.

## Phase 1: Design & Contracts

**Status**: To be completed after Phase 0

### Deliverables

1. **data-model.md**: Entity definitions with fields, relationships, and validation rules
2. **contracts/auth-api.yaml**: OpenAPI specification for authentication endpoints
3. **contracts/todos-api.yaml**: OpenAPI specification for todo CRUD endpoints
4. **quickstart.md**: Developer setup instructions for local development

### Data Model Preview

**Entities**:
- User (id, email, hashed_password, created_at)
- Todo (id, user_id, title, description, is_completed, created_at, updated_at)

**Relationships**:
- User 1:N Todo (one user has many todos)

### API Endpoints Preview

**Authentication**:
- POST /api/auth/signup - Create new user account
- POST /api/auth/signin - Authenticate user and issue JWT
- POST /api/auth/logout - Invalidate user session

**Todos** (all require JWT authentication):
- GET /api/todos - List authenticated user's todos (with optional status filter)
- POST /api/todos - Create new todo for authenticated user
- GET /api/todos/{id} - Get specific todo (ownership verified)
- PUT /api/todos/{id} - Update todo (ownership verified)
- DELETE /api/todos/{id} - Delete todo (ownership verified)
- PATCH /api/todos/{id}/toggle - Toggle todo completion status

## Implementation Phases (High-Level)

### Phase 1: Project Setup & Configuration
- Initialize Next.js project with App Router and TypeScript
- Initialize FastAPI project with SQLModel
- Configure Tailwind CSS for frontend
- Setup Neon PostgreSQL database connection
- Configure environment variables for both frontend and backend
- Setup Better Auth with JWT configuration

### Phase 2: Authentication System
- Implement User model in backend (SQLModel)
- Implement password hashing service
- Create signup endpoint (POST /api/auth/signup)
- Create signin endpoint (POST /api/auth/signin)
- Create JWT verification middleware for FastAPI
- Implement Better Auth client in frontend
- Create SignUp page and form component
- Create SignIn page and form component
- Implement Next.js middleware for route protection

### Phase 3: Todo Data Layer
- Implement Todo model in backend (SQLModel)
- Create database migration (if using Alembic)
- Implement todo service with user_id filtering
- Create todo CRUD endpoints with JWT protection
- Implement request/response schemas with validation

### Phase 4: Todo Frontend UI
- Create Dashboard page (protected route)
- Implement TodoList component
- Implement TodoCard component with completion toggle
- Implement TodoForm component (create/edit)
- Implement TodoFilters component (All/Completed/Pending)
- Implement Navbar component with logout
- Add loading states and optimistic updates

### Phase 5: UI/UX Polish
- Apply Tailwind CSS styling (soft colors, rounded cards, shadows)
- Implement hover and focus effects
- Add smooth transitions and animations
- Implement toast notifications for success/error messages
- Add empty state UI (no todos yet)
- Ensure responsive design (mobile, tablet, desktop)

### Phase 6: Security & Validation
- Implement input validation on frontend (client-side)
- Implement input validation on backend (Pydantic schemas)
- Add input sanitization to prevent XSS
- Verify JWT verification on all protected endpoints
- Test unauthorized access scenarios
- Implement proper error messages (non-technical)

### Phase 7: Testing & Quality Assurance
- Write backend API tests (pytest)
- Write frontend component tests (Jest + React Testing Library)
- Manual testing of all user stories
- Test edge cases (whitespace, long text, session expiry, rapid actions)
- Performance testing (100 todos per user)
- Cross-browser testing

### Phase 8: Deployment & Documentation
- Deploy backend to Railway/Render
- Deploy frontend to Vercel
- Configure production environment variables
- Test production deployment
- Write README with setup instructions
- Prepare demo data for hackathon presentation

## Post-Design Constitution Check

*Re-evaluation after Phase 0 and Phase 1 completion*

### Principle I: Spec-Driven Development ✅ PASS
- ✅ All design artifacts reference spec requirements
- ✅ No undocumented features added during planning
- ✅ Research decisions documented with rationale
- ✅ API contracts match functional requirements

### Principle II: Security-First Architecture ✅ PASS
- ✅ JWT verification middleware designed for all protected endpoints
- ✅ User identity extraction from JWT claims (not client input)
- ✅ Query-level user_id filtering enforced in data model
- ✅ Password hashing with bcrypt (12 rounds) specified
- ✅ httpOnly cookies for XSS protection

### Principle III: Technology Stack Compliance ✅ PASS
- ✅ All technologies match approved stack
- ✅ Next.js 16+ App Router (not Pages Router)
- ✅ Python FastAPI with SQLModel
- ✅ Neon Serverless PostgreSQL
- ✅ Better Auth with JWT tokens

### Principle IV: API Contract Enforcement ✅ PASS
- ✅ OpenAPI contracts created for all endpoints
- ✅ Standard HTTP status codes documented
- ✅ Request/response schemas defined with validation
- ✅ Error response format standardized

### Principle V: Data Isolation & Multi-Tenancy ✅ PASS
- ✅ Foreign key constraints defined (user_id → users.id)
- ✅ Indexes on user_id for performance
- ✅ Query patterns enforce user_id filtering
- ✅ Cascade deletion configured

### Principle VI: Deterministic & Reproducible Builds ✅ PASS
- ✅ All design decisions documented in research.md
- ✅ Complete quickstart guide for reproducible setup
- ✅ Environment variable templates provided
- ✅ PHR will be created for this planning session

**Post-Design Gate Status**: ✅ ALL CHECKS PASSED - Ready for task generation

---

## Next Steps

1. ✅ Complete this plan.md
2. ✅ Generate research.md (Phase 0) - Technology decisions resolved
3. ✅ Generate data-model.md (Phase 1) - Entities and relationships defined
4. ✅ Generate API contracts (Phase 1) - All endpoints documented
5. ✅ Generate quickstart.md (Phase 1) - Developer setup guide created
6. ✅ Update agent context with technology stack
7. ✅ Re-run constitution check post-design
8. ⏳ **NEXT**: Proceed to `/sp.tasks` command for task generation

## Architectural Decisions Requiring ADR

The following significant architectural decisions should be documented with ADRs:

1. **JWT-based Authentication Strategy** - Decision to use Better Auth with JWT tokens instead of session-based auth. Impacts: scalability, statelessness, token expiration handling.

2. **Frontend-Backend Separation** - Decision to separate Next.js frontend and FastAPI backend instead of using Next.js API routes. Impacts: deployment flexibility, technology choice, API contract enforcement.

3. **SQLModel ORM Choice** - Decision to use SQLModel instead of raw SQL or other ORMs (SQLAlchemy, Tortoise). Impacts: type safety, Pydantic integration, async support.

**Suggestion**: After completing Phase 1 design, run `/sp.adr` for each decision above to document rationale, alternatives, and tradeoffs.
