# Backend API - Task Management Core

FastAPI backend for secure, multi-user task management with JWT authentication and Neon PostgreSQL.

## Quick Start

### Prerequisites
- Python 3.11+
- Neon PostgreSQL account
- Better Auth JWT secret

### Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your Neon connection string and JWT secret
```

4. Run the server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

5. Access API documentation:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

- `GET /api/tasks` - List all tasks for authenticated user
- `POST /api/tasks` - Create new task
- `GET /api/tasks/{id}` - Get single task by ID
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

All endpoints require JWT authentication via `Authorization: Bearer <token>` header.

## Testing

Run tests:
```bash
pytest
```

Run with coverage:
```bash
pytest --cov=app --cov-report=html
```

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration
│   ├── database.py          # Database connection
│   ├── models/              # SQLModel entities
│   ├── schemas/             # Pydantic schemas
│   ├── api/
│   │   ├── deps.py          # Dependencies
│   │   └── routes/          # API endpoints
│   └── core/
│       └── security.py      # JWT verification
├── tests/                   # Test files
└── requirements.txt         # Dependencies
```

## Documentation

See `specs/003-backend-task-api/` for:
- Feature specification
- Implementation plan
- Data model
- API contracts
- Quickstart guide
