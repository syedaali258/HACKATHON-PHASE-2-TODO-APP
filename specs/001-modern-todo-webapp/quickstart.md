# Quickstart Guide: Modern Todo Web Application

**Feature**: Modern Todo Web Application
**Branch**: `001-modern-todo-webapp`
**Last Updated**: 2026-02-09

## Overview

This guide provides step-by-step instructions for setting up the Modern Todo Web Application development environment. The application consists of three components:
- **Frontend**: Next.js 16+ with TypeScript and Tailwind CSS
- **Backend**: Python FastAPI with SQLModel
- **Database**: Neon Serverless PostgreSQL

## Prerequisites

### Required Software

- **Node.js**: v18.17.0 or higher
- **npm**: v9.0.0 or higher (comes with Node.js)
- **Python**: 3.11 or higher
- **pip**: Latest version
- **Git**: Latest version

### Required Accounts

- **Neon Account**: Sign up at https://neon.tech for PostgreSQL database
- **Vercel Account** (optional): For frontend deployment
- **Railway/Render Account** (optional): For backend deployment

### Verify Prerequisites

```bash
# Check Node.js version
node --version  # Should be v18.17.0 or higher

# Check npm version
npm --version  # Should be v9.0.0 or higher

# Check Python version
python --version  # Should be 3.11 or higher

# Check pip version
pip --version

# Check Git version
git --version
```

---

## Project Setup

### 1. Clone Repository

```bash
# Clone the repository
git clone <repository-url>
cd HACKATHON-PHASE-2

# Checkout the feature branch
git checkout 001-modern-todo-webapp
```

---

## Database Setup (Neon PostgreSQL)

### 1. Create Neon Project

1. Go to https://neon.tech and sign in
2. Click "Create Project"
3. Choose a project name (e.g., "modern-todo-app")
4. Select a region (choose closest to your location)
5. Click "Create Project"

### 2. Get Connection String

1. In your Neon dashboard, go to "Connection Details"
2. Copy the connection string (it looks like):
   ```
   postgresql://username:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require
   ```
3. Save this for the backend configuration

### 3. Initialize Database Schema

The database tables will be created automatically by SQLModel when the backend starts for the first time. Alternatively, you can run the migration SQL manually:

```sql
-- Run this in Neon SQL Editor if you want to create tables manually

-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create todos table
CREATE TABLE todos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_user_completed ON todos(user_id, is_completed);
```

---

## Backend Setup (FastAPI)

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Create Virtual Environment

```bash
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
# Install Python dependencies
pip install -r requirements.txt
```

**Expected dependencies** (create `requirements.txt` if not exists):
```txt
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlmodel==0.0.14
psycopg2-binary==2.9.9
asyncpg==0.29.0
pydantic[email]==2.5.3
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
python-dotenv==1.0.0
```

### 4. Configure Environment Variables

Create `.env` file in the `backend/` directory:

```bash
# Copy example file
cp .env.example .env

# Edit .env file
```

**Required environment variables** (`.env`):
```env
# Database Configuration
DATABASE_URL=postgresql://username:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require

# JWT Configuration
BETTER_AUTH_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=1

# CORS Configuration (for local development)
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Application Configuration
ENVIRONMENT=development
```

**Generate secure JWT secret**:
```bash
# Generate a random secret key
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 5. Start Backend Server

```bash
# Make sure virtual environment is activated
# Start FastAPI server with hot reload
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

**Expected output**:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### 6. Verify Backend

Open browser and navigate to:
- **API Docs**: http://localhost:8000/docs (Swagger UI)
- **Alternative Docs**: http://localhost:8000/redoc (ReDoc)
- **Health Check**: http://localhost:8000/health (if implemented)

---

## Frontend Setup (Next.js)

### 1. Navigate to Frontend Directory

```bash
# Open new terminal (keep backend running)
cd frontend
```

### 2. Install Dependencies

```bash
# Install Node.js dependencies
npm install
```

**Expected dependencies** (from `package.json`):
```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "better-auth": "^1.0.0",
    "react-hot-toast": "^2.4.1"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^15.0.0"
  }
}
```

### 3. Configure Environment Variables

Create `.env.local` file in the `frontend/` directory:

```bash
# Copy example file
cp .env.local.example .env.local

# Edit .env.local file
```

**Required environment variables** (`.env.local`):
```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Better Auth Configuration
BETTER_AUTH_SECRET=your-super-secret-jwt-key-change-this-in-production
BETTER_AUTH_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

**Important**: Use the same `BETTER_AUTH_SECRET` as the backend!

### 4. Start Frontend Development Server

```bash
# Start Next.js development server
npm run dev
```

**Expected output**:
```
   ▲ Next.js 15.0.0
   - Local:        http://localhost:3000
   - Network:      http://192.168.1.x:3000

 ✓ Ready in 2.5s
```

### 5. Verify Frontend

Open browser and navigate to:
- **Application**: http://localhost:3000
- **Sign Up Page**: http://localhost:3000/signup
- **Sign In Page**: http://localhost:3000/signin

---

## Development Workflow

### Running Both Services

**Terminal 1 - Backend**:
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
```

### Testing the Application

1. **Create Account**:
   - Navigate to http://localhost:3000/signup
   - Enter email and password
   - Click "Sign Up"
   - Should redirect to dashboard

2. **Create Todo**:
   - On dashboard, enter todo title
   - Optionally add description
   - Click "Add Todo"
   - Todo should appear in list

3. **Toggle Completion**:
   - Click checkbox on todo card
   - Todo should show completed state (strikethrough)

4. **Filter Todos**:
   - Click "All", "Completed", or "Pending" buttons
   - List should filter accordingly

5. **Edit Todo**:
   - Click edit button on todo card
   - Modify title or description
   - Save changes

6. **Delete Todo**:
   - Click delete button on todo card
   - Todo should be removed from list

7. **Sign Out**:
   - Click "Logout" in navbar
   - Should redirect to signin page

---

## Troubleshooting

### Backend Issues

**Issue**: `ModuleNotFoundError: No module named 'fastapi'`
```bash
# Solution: Install dependencies
pip install -r requirements.txt
```

**Issue**: `sqlalchemy.exc.OperationalError: could not connect to server`
```bash
# Solution: Check DATABASE_URL in .env
# Verify Neon database is running
# Check network connectivity
```

**Issue**: `jose.exceptions.JWTError: Invalid token`
```bash
# Solution: Ensure BETTER_AUTH_SECRET matches between frontend and backend
# Check token expiration settings
```

### Frontend Issues

**Issue**: `Error: Cannot find module 'next'`
```bash
# Solution: Install dependencies
npm install
```

**Issue**: `Failed to fetch` or CORS errors
```bash
# Solution: Check CORS_ORIGINS in backend .env
# Ensure backend is running on port 8000
# Verify NEXT_PUBLIC_API_URL in frontend .env.local
```

**Issue**: Authentication not working
```bash
# Solution: Verify BETTER_AUTH_SECRET matches in both .env files
# Check browser console for errors
# Verify cookies are being set (check DevTools > Application > Cookies)
```

### Database Issues

**Issue**: Tables not created
```bash
# Solution: Run migration SQL manually in Neon SQL Editor
# Or ensure SQLModel is configured to create tables on startup
```

**Issue**: Connection timeout
```bash
# Solution: Check Neon project is active (not suspended)
# Verify connection string includes ?sslmode=require
# Check firewall/network settings
```

---

## Project Structure Reference

```
HACKATHON-PHASE-2/
├── backend/
│   ├── src/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Configuration
│   │   ├── database.py          # Database connection
│   │   ├── models/              # SQLModel entities
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── services/            # Business logic
│   │   ├── middleware/          # JWT verification
│   │   └── api/                 # API endpoints
│   ├── tests/                   # Backend tests
│   ├── requirements.txt         # Python dependencies
│   ├── .env                     # Environment variables (DO NOT COMMIT)
│   └── .env.example             # Environment template
│
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js App Router pages
│   │   ├── components/          # React components
│   │   ├── lib/                 # Utilities and API client
│   │   └── middleware.ts        # Route protection
│   ├── public/                  # Static assets
│   ├── package.json             # Node dependencies
│   ├── .env.local               # Environment variables (DO NOT COMMIT)
│   └── .env.local.example       # Environment template
│
└── specs/
    └── 001-modern-todo-webapp/
        ├── spec.md              # Feature specification
        ├── plan.md              # Implementation plan
        ├── research.md          # Technology research
        ├── data-model.md        # Data entities
        ├── quickstart.md        # This file
        └── contracts/           # API contracts
```

---

## Next Steps

After completing the setup:

1. **Review Documentation**:
   - Read `spec.md` for feature requirements
   - Review `data-model.md` for entity definitions
   - Check `contracts/` for API specifications

2. **Start Development**:
   - Run `/sp.tasks` to generate implementation tasks
   - Follow task order for systematic development
   - Create PHRs for significant prompts

3. **Testing**:
   - Test each user story independently
   - Verify security (data isolation, authentication)
   - Check edge cases (long text, rapid actions, etc.)

4. **Deployment** (when ready):
   - Deploy backend to Railway or Render
   - Deploy frontend to Vercel
   - Update environment variables for production

---

## Useful Commands

### Backend
```bash
# Start server
uvicorn src.main:app --reload

# Run tests
pytest

# Check code style
black src/
flake8 src/

# Generate requirements
pip freeze > requirements.txt
```

### Frontend
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Run tests
npm test
```

### Database
```bash
# Connect to Neon database (using psql)
psql "postgresql://username:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require"

# Run migrations (if using Alembic)
alembic upgrade head
```

---

## Support

For issues or questions:
- Check troubleshooting section above
- Review API documentation at http://localhost:8000/docs
- Consult `research.md` for technology-specific guidance
- Check constitution at `.specify/memory/constitution.md` for project principles

---

**Happy Coding! 🚀**
