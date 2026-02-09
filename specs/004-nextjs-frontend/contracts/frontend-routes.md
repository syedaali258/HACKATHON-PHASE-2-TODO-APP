# Frontend Routes Contract

**Feature**: 004-nextjs-frontend
**Date**: 2026-02-08
**Purpose**: Define all frontend routes, their protection status, and navigation flows

## Route Structure

### Public Routes (Unauthenticated Access)

#### 1. Landing Page
- **Path**: `/`
- **File**: `app/page.tsx`
- **Purpose**: Root landing page, redirects based on auth status
- **Behavior**:
  - If authenticated: redirect to `/dashboard`
  - If unauthenticated: redirect to `/signin`
- **Components**: None (redirect only)

#### 2. Sign In Page
- **Path**: `/signin`
- **File**: `app/(auth)/signin/page.tsx`
- **Purpose**: User authentication (login)
- **Behavior**:
  - If authenticated: redirect to `/dashboard`
  - If unauthenticated: show sign in form
- **Components**: `SignInForm`
- **Form Fields**:
  - Email (required, email validation)
  - Password (required, min 1 character)
- **Actions**:
  - Submit → Better Auth sign in → redirect to `/dashboard`
  - Link to `/signup` for new users
- **Error Handling**:
  - Invalid credentials: show error message
  - Network error: show retry option

#### 3. Sign Up Page
- **Path**: `/signup`
- **File**: `app/(auth)/signup/page.tsx`
- **Purpose**: New user registration
- **Behavior**:
  - If authenticated: redirect to `/dashboard`
  - If unauthenticated: show sign up form
- **Components**: `SignUpForm`
- **Form Fields**:
  - Email (required, email validation)
  - Password (required, min 8 characters)
  - Name (optional, max 100 characters)
- **Actions**:
  - Submit → Better Auth sign up → auto sign in → redirect to `/dashboard`
  - Link to `/signin` for existing users
- **Error Handling**:
  - Email already exists: show error message
  - Validation errors: show field-specific errors
  - Network error: show retry option

---

### Protected Routes (Authentication Required)

#### 4. Dashboard Page
- **Path**: `/dashboard`
- **File**: `app/(protected)/dashboard/page.tsx`
- **Purpose**: Main task management interface
- **Behavior**:
  - If unauthenticated: redirect to `/signin` (via middleware)
  - If authenticated: show task dashboard
- **Components**:
  - `TaskList` (displays all user's tasks)
  - `CreateTaskForm` (inline or modal)
  - `TaskItem` (individual task with actions)
  - `EditTaskModal` (edit task details)
  - `DeleteConfirmDialog` (confirm deletion)
- **Data Loading**:
  - Fetch tasks on mount: GET /api/tasks
  - Show loading spinner during fetch
  - Show empty state if no tasks
  - Show error message if fetch fails
- **Actions**:
  - Create task → POST /api/tasks → add to list
  - Toggle completion → PUT /api/tasks/{id} → update in list
  - Edit task → PUT /api/tasks/{id} → update in list
  - Delete task → DELETE /api/tasks/{id} → remove from list
  - Logout → Better Auth sign out → redirect to `/signin`
- **Error Handling**:
  - API errors: show error message with retry option
  - Token expired: redirect to `/signin`
  - Network error: show offline message

---

## Route Groups

### Auth Route Group
- **Path**: `app/(auth)/`
- **Purpose**: Group public authentication pages
- **Layout**: Minimal layout (no navigation, centered forms)
- **Routes**: `/signin`, `/signup`

### Protected Route Group
- **Path**: `app/(protected)/`
- **Purpose**: Group authenticated pages
- **Layout**: Full layout (navigation, header with logout)
- **Routes**: `/dashboard`
- **Middleware**: Enforces authentication via `middleware.ts`

---

## Navigation Flows

### New User Flow
```
1. User visits `/` → redirects to `/signin`
2. User clicks "Sign up" → navigates to `/signup`
3. User submits sign up form → Better Auth creates account
4. Auto sign in → redirects to `/dashboard`
5. User sees empty state → clicks "Create Task"
6. User creates first task → task appears in list
```

### Returning User Flow
```
1. User visits `/` → redirects to `/dashboard` (if token valid)
2. User sees task list → performs CRUD operations
3. User clicks "Logout" → Better Auth sign out → redirects to `/signin`
```

### Unauthenticated Access Attempt
```
1. User tries to access `/dashboard` directly
2. Middleware checks for auth token
3. No token found → redirects to `/signin`
4. User signs in → redirects back to `/dashboard`
```

### Token Expiration Flow
```
1. User is on `/dashboard` with expired token
2. User performs action (e.g., create task)
3. API returns 401 Unauthorized
4. API client interceptor catches error
5. Better Auth sign out → redirects to `/signin`
6. User signs in again → redirects to `/dashboard`
```

---

## Middleware Configuration

**File**: `middleware.ts`

**Protected Patterns**:
- `/dashboard/*` - Requires authentication

**Public Patterns**:
- `/signin` - Public (redirects if authenticated)
- `/signup` - Public (redirects if authenticated)
- `/` - Public (redirects based on auth status)

**Excluded Patterns** (no middleware):
- `/api/*` - API routes (handled by backend)
- `/_next/static/*` - Next.js static files
- `/_next/image/*` - Next.js image optimization
- `/favicon.ico` - Favicon

**Middleware Logic**:
```typescript
export function middleware(request: NextRequest) {
  const token = request.cookies.get("better-auth.session_token")
  const { pathname } = request.nextUrl

  // Redirect authenticated users away from auth pages
  if (token && (pathname === "/signin" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Redirect unauthenticated users to signin
  if (!token && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/signin", request.url))
  }

  // Root redirect based on auth status
  if (pathname === "/") {
    const redirectUrl = token ? "/dashboard" : "/signin"
    return NextResponse.redirect(new URL(redirectUrl, request.url))
  }

  return NextResponse.next()
}
```

---

## Loading and Error States

### Loading States (loading.tsx)

**Dashboard Loading**:
- **File**: `app/(protected)/dashboard/loading.tsx`
- **Display**: Full-page loading spinner with message
- **Trigger**: Automatic during async data fetching

### Error States (error.tsx)

**Dashboard Error**:
- **File**: `app/(protected)/dashboard/error.tsx`
- **Display**: Error message with retry button
- **Trigger**: Unhandled errors during rendering or data fetching
- **Actions**: Reset button to retry operation

---

## SEO and Metadata

### Page Titles
- `/` - "Task Manager"
- `/signin` - "Sign In | Task Manager"
- `/signup` - "Sign Up | Task Manager"
- `/dashboard` - "Dashboard | Task Manager"

### Meta Tags
- Description: "Manage your tasks efficiently with our simple task manager"
- Viewport: "width=device-width, initial-scale=1"
- Charset: "utf-8"

---

## Accessibility

### Keyboard Navigation
- All forms accessible via Tab key
- Submit on Enter key
- Escape key closes modals
- Focus management for modals and dialogs

### ARIA Labels
- Form inputs have associated labels
- Buttons have descriptive aria-labels
- Loading states announced to screen readers
- Error messages associated with form fields

### Semantic HTML
- `<main>` for main content
- `<nav>` for navigation
- `<form>` for forms
- `<button>` for actions (not `<div>` with onClick)

---

## Future Routes (Out of Scope)

- `/profile` - User profile management
- `/settings` - Application settings
- `/tasks/:id` - Individual task detail page
- `/forgot-password` - Password reset flow
- `/verify-email` - Email verification page

---

## Notes

- All routes use Next.js 16+ App Router (no Pages Router)
- Server Components by default, Client Components only when needed
- Middleware runs on edge runtime for fast redirects
- All protected routes require valid JWT token
- Token validation happens in middleware (before page load)
- Better Auth handles token refresh automatically
