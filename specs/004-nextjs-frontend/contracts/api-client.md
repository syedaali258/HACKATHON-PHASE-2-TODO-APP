# API Client Contract

**Feature**: 004-nextjs-frontend
**Date**: 2026-02-08
**Purpose**: Define the API client interface for communicating with the FastAPI backend

## Overview

This document defines the contract between the Next.js frontend and the FastAPI backend. All API calls are authenticated using JWT tokens automatically attached by the API client.

---

## Base Configuration

### API Client Setup

**File**: `lib/api/client.ts`

```typescript
import axios, { AxiosInstance, AxiosError } from "axios"
import { authClient } from "@/lib/auth/better-auth"

const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
})

// Request interceptor: attach JWT token
apiClient.interceptors.request.use(
  async (config) => {
    const session = await authClient.getSession()
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor: handle errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, sign out and redirect
      await authClient.signOut()
      window.location.href = "/signin"
    }
    return Promise.reject(error)
  }
)

export default apiClient
```

### Environment Variables

**File**: `.env.local`

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
```

---

## Task API Methods

**File**: `lib/api/tasks.ts`

### 1. List All Tasks

**Method**: `GET /api/tasks`

**Purpose**: Retrieve all tasks for the authenticated user

**Request**:
```typescript
export async function getTasks(): Promise<Task[]> {
  const response = await apiClient.get<Task[]>("/api/tasks")
  return response.data
}
```

**Response** (200 OK):
```json
[
  {
    "id": 1,
    "user_id": "user-123",
    "title": "Complete project",
    "description": "Finish the hackathon project",
    "is_completed": false,
    "created_at": "2026-02-08T10:00:00.000Z",
    "updated_at": "2026-02-08T10:00:00.000Z"
  }
]
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `500 Internal Server Error`: Database error

**Usage**:
```typescript
// In component
const [tasks, setTasks] = useState<Task[]>([])
const [isLoading, setIsLoading] = useState(true)

useEffect(() => {
  getTasks()
    .then(setTasks)
    .catch(error => console.error("Failed to load tasks:", error))
    .finally(() => setIsLoading(false))
}, [])
```

---

### 2. Create New Task

**Method**: `POST /api/tasks`

**Purpose**: Create a new task for the authenticated user

**Request**:
```typescript
export async function createTask(input: TaskCreateInput): Promise<Task> {
  const response = await apiClient.post<Task>("/api/tasks", input)
  return response.data
}
```

**Request Body**:
```json
{
  "title": "New task",
  "description": "Task description (optional)",
  "is_completed": false
}
```

**Response** (201 Created):
```json
{
  "id": 2,
  "user_id": "user-123",
  "title": "New task",
  "description": "Task description (optional)",
  "is_completed": false,
  "created_at": "2026-02-08T11:00:00.000Z",
  "updated_at": "2026-02-08T11:00:00.000Z"
}
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `422 Unprocessable Entity`: Validation error (empty title, title too long, etc.)
- `500 Internal Server Error`: Database error

**Validation Errors** (422):
```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "Title cannot be empty or whitespace",
      "type": "value_error"
    }
  ]
}
```

**Usage**:
```typescript
// In component
const handleCreateTask = async (input: TaskCreateInput) => {
  try {
    const newTask = await createTask(input)
    setTasks(prev => [...prev, newTask])
    toast.success("Task created successfully")
  } catch (error) {
    toast.error("Failed to create task")
  }
}
```

---

### 3. Get Single Task

**Method**: `GET /api/tasks/{id}`

**Purpose**: Retrieve a specific task by ID (with ownership verification)

**Request**:
```typescript
export async function getTask(id: number): Promise<Task> {
  const response = await apiClient.get<Task>(`/api/tasks/${id}`)
  return response.data
}
```

**Response** (200 OK):
```json
{
  "id": 1,
  "user_id": "user-123",
  "title": "Complete project",
  "description": "Finish the hackathon project",
  "is_completed": false,
  "created_at": "2026-02-08T10:00:00.000Z",
  "updated_at": "2026-02-08T10:00:00.000Z"
}
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `404 Not Found`: Task doesn't exist OR user doesn't own it (prevents enumeration)
- `422 Unprocessable Entity`: Invalid task ID format
- `500 Internal Server Error`: Database error

**Usage**:
```typescript
// In component
const [task, setTask] = useState<Task | null>(null)

useEffect(() => {
  getTask(taskId)
    .then(setTask)
    .catch(error => {
      if (error.response?.status === 404) {
        toast.error("Task not found")
      }
    })
}, [taskId])
```

---

### 4. Update Task

**Method**: `PUT /api/tasks/{id}`

**Purpose**: Update an existing task (partial update supported)

**Request**:
```typescript
export async function updateTask(
  id: number,
  input: TaskUpdateInput
): Promise<Task> {
  const response = await apiClient.put<Task>(`/api/tasks/${id}`, input)
  return response.data
}
```

**Request Body** (all fields optional):
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "is_completed": true
}
```

**Response** (200 OK):
```json
{
  "id": 1,
  "user_id": "user-123",
  "title": "Updated title",
  "description": "Updated description",
  "is_completed": true,
  "created_at": "2026-02-08T10:00:00.000Z",
  "updated_at": "2026-02-08T12:00:00.000Z"
}
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `404 Not Found`: Task doesn't exist OR user doesn't own it
- `422 Unprocessable Entity`: Validation error (empty title, title too long, etc.)
- `500 Internal Server Error`: Database error

**Usage** (Optimistic Update):
```typescript
// In component
const handleToggleCompletion = async (taskId: number) => {
  const task = tasks.find(t => t.id === taskId)
  if (!task) return

  // Optimistic update
  setTasks(prev => prev.map(t =>
    t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
  ))

  try {
    await updateTask(taskId, { is_completed: !task.is_completed })
  } catch (error) {
    // Revert on error
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, is_completed: task.is_completed } : t
    ))
    toast.error("Failed to update task")
  }
}
```

---

### 5. Delete Task

**Method**: `DELETE /api/tasks/{id}`

**Purpose**: Permanently delete a task

**Request**:
```typescript
export async function deleteTask(id: number): Promise<void> {
  await apiClient.delete(`/api/tasks/${id}`)
}
```

**Response** (204 No Content):
- Empty response body

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `404 Not Found`: Task doesn't exist OR user doesn't own it
- `500 Internal Server Error`: Database error

**Usage**:
```typescript
// In component
const handleDeleteTask = async (taskId: number) => {
  if (!confirm("Are you sure you want to delete this task?")) {
    return
  }

  try {
    await deleteTask(taskId)
    setTasks(prev => prev.filter(t => t.id !== taskId))
    toast.success("Task deleted successfully")
  } catch (error) {
    toast.error("Failed to delete task")
  }
}
```

---

## Error Handling

### Error Types

```typescript
// types/api.ts
export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

export function isApiError(error: unknown): error is AxiosError<ApiError> {
  return axios.isAxiosError(error)
}
```

### Error Handler Utility

```typescript
// lib/api/errors.ts
import { AxiosError } from "axios"

export function handleApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const message = error.response?.data?.message

    switch (status) {
      case 401:
        return "Authentication required. Please sign in."
      case 404:
        return "Resource not found."
      case 422:
        return message || "Validation error. Please check your input."
      case 500:
        return "Server error. Please try again later."
      default:
        return message || "An unexpected error occurred."
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return "An unexpected error occurred."
}
```

### Usage in Components

```typescript
import { handleApiError } from "@/lib/api/errors"

try {
  await createTask(input)
} catch (error) {
  const errorMessage = handleApiError(error)
  toast.error(errorMessage)
}
```

---

## Authentication Integration

### Better Auth Configuration

**File**: `lib/auth/better-auth.ts`

```typescript
import { createAuthClient } from "better-auth/client"

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
})

// Session hook
export { useSession } from "better-auth/react"
```

### Sign Up

```typescript
export async function signUp(input: SignUpInput): Promise<void> {
  await authClient.signUp({
    email: input.email,
    password: input.password,
    name: input.name,
  })
}
```

### Sign In

```typescript
export async function signIn(input: SignInInput): Promise<void> {
  await authClient.signIn({
    email: input.email,
    password: input.password,
  })
}
```

### Sign Out

```typescript
export async function signOut(): Promise<void> {
  await authClient.signOut()
}
```

---

## Type Definitions

### Complete API Client Types

```typescript
// lib/api/tasks.ts
import apiClient from "./client"
import type { Task, TaskCreateInput, TaskUpdateInput } from "@/types/task"

export const taskApi = {
  getAll: (): Promise<Task[]> =>
    apiClient.get<Task[]>("/api/tasks").then(res => res.data),

  getById: (id: number): Promise<Task> =>
    apiClient.get<Task>(`/api/tasks/${id}`).then(res => res.data),

  create: (input: TaskCreateInput): Promise<Task> =>
    apiClient.post<Task>("/api/tasks", input).then(res => res.data),

  update: (id: number, input: TaskUpdateInput): Promise<Task> =>
    apiClient.put<Task>(`/api/tasks/${id}`, input).then(res => res.data),

  delete: (id: number): Promise<void> =>
    apiClient.delete(`/api/tasks/${id}`).then(() => undefined),
}
```

---

## CORS Configuration

The backend must be configured to allow requests from the frontend origin:

**Backend CORS Settings** (already configured in backend/app/main.py):
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Testing the API Client

### Manual Testing Checklist

- [ ] API client attaches JWT token to all requests
- [ ] 401 errors trigger automatic sign out and redirect
- [ ] Network errors are caught and displayed to user
- [ ] Validation errors (422) show field-specific messages
- [ ] Optimistic updates work correctly
- [ ] Error rollback works when API calls fail
- [ ] Loading states shown during API calls
- [ ] CORS allows requests from frontend origin

### Example Test Scenarios

1. **Create task without authentication**:
   - Expected: 401 error, redirect to signin

2. **Create task with invalid data**:
   - Expected: 422 error, validation messages displayed

3. **Toggle task completion**:
   - Expected: Optimistic update, then confirmed by API response

4. **Delete task that doesn't exist**:
   - Expected: 404 error, task remains in list

5. **Network failure during create**:
   - Expected: Error message, task not added to list

---

## Notes

- All API calls are asynchronous (Promise-based)
- JWT token automatically attached by request interceptor
- 401 errors automatically trigger sign out and redirect
- Optimistic updates improve perceived performance
- Error handling is centralized in the API client
- Type safety enforced with TypeScript throughout
- No direct database access from frontend (all via API)
