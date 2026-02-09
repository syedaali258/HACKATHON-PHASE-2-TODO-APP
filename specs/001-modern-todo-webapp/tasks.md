# Tasks: Modern Todo Web Application

**Input**: Design documents from `/specs/001-modern-todo-webapp/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests are NOT included in this task list (not requested in specification)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`
- **Frontend**: `frontend/src/`
- **Contracts**: `specs/001-modern-todo-webapp/contracts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create backend directory structure (src/, models/, schemas/, services/, middleware/, api/, tests/)
- [ ] T002 Create frontend directory structure (app/, components/, lib/)
- [ ] T003 [P] Initialize Python project with requirements.txt (FastAPI, SQLModel, python-jose, passlib, asyncpg, uvicorn)
- [ ] T004 [P] Initialize Next.js project with package.json (Next.js 16+, React 18+, TypeScript, Tailwind CSS, Better Auth, react-hot-toast)
- [ ] T005 [P] Create backend/.env.example with DATABASE_URL, BETTER_AUTH_SECRET, JWT_ALGORITHM, CORS_ORIGINS
- [ ] T006 [P] Create frontend/.env.local.example with NEXT_PUBLIC_API_URL, BETTER_AUTH_SECRET
- [ ] T007 [P] Configure Tailwind CSS in frontend/tailwind.config.js
- [ ] T008 [P] Create backend/src/config.py for environment variable management
- [ ] T009 [P] Create frontend/src/lib/types.ts for TypeScript type definitions

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T010 Setup Neon PostgreSQL database connection in backend/src/database.py with async session management
- [ ] T011 Create database tables using SQLModel (users and todos tables with indexes)
- [ ] T012 [P] Implement JWT verification middleware in backend/src/middleware/auth_middleware.py
- [ ] T013 [P] Create get_current_user dependency in backend/src/middleware/auth_middleware.py for extracting user_id from JWT
- [ ] T014 [P] Implement password hashing utilities in backend/src/services/auth_service.py (hash_password, verify_password using passlib/bcrypt)
- [ ] T015 [P] Create standardized error response handler in backend/src/main.py
- [ ] T016 [P] Configure CORS middleware in backend/src/main.py for frontend origin
- [ ] T017 [P] Create API client utility in frontend/src/lib/api.ts with auth header injection
- [ ] T018 [P] Setup Better Auth client configuration in frontend/src/lib/auth.ts
- [ ] T019 [P] Create reusable UI components: frontend/src/components/ui/Button.tsx
- [ ] T020 [P] Create reusable UI components: frontend/src/components/ui/Input.tsx
- [ ] T021 [P] Create toast notification component in frontend/src/components/ui/Toast.tsx using react-hot-toast
- [ ] T022 Initialize FastAPI app in backend/src/main.py with router registration

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - User Registration and Authentication (Priority: P1) 🎯 MVP

**Goal**: Enable users to create accounts, sign in with email/password, and access protected routes with JWT authentication

**Independent Test**: Create a new account at /signup, sign in at /signin, verify redirect to /dashboard, sign out, confirm redirect to /signin and dashboard is inaccessible

### Implementation for User Story 1

- [ ] T023 [P] [US1] Create User model in backend/src/models/user.py (id, email, hashed_password, created_at)
- [ ] T024 [P] [US1] Create auth request schemas in backend/src/schemas/auth.py (SignUpRequest, SignInRequest)
- [ ] T025 [P] [US1] Create auth response schemas in backend/src/schemas/auth.py (UserResponse, AuthSuccessResponse)
- [ ] T026 [US1] Implement signup endpoint POST /api/auth/signup in backend/src/api/auth.py (validate email, hash password, create user, issue JWT)
- [ ] T027 [US1] Implement signin endpoint POST /api/auth/signin in backend/src/api/auth.py (verify credentials, issue JWT with httpOnly cookie)
- [ ] T028 [US1] Implement logout endpoint POST /api/auth/logout in backend/src/api/auth.py (clear auth cookie)
- [ ] T029 [P] [US1] Create SignUpForm component in frontend/src/components/auth/SignUpForm.tsx (email/password inputs, validation, API call)
- [ ] T030 [P] [US1] Create SignInForm component in frontend/src/components/auth/SignInForm.tsx (email/password inputs, validation, API call)
- [ ] T031 [P] [US1] Create signup page in frontend/src/app/signup/page.tsx
- [ ] T032 [P] [US1] Create signin page in frontend/src/app/signin/page.tsx
- [ ] T033 [US1] Implement Next.js middleware in frontend/src/middleware.ts for route protection (redirect unauthenticated users to /signin)
- [ ] T034 [US1] Create root layout in frontend/src/app/layout.tsx with Better Auth provider
- [ ] T035 [US1] Create landing page in frontend/src/app/page.tsx (redirect to /signin or /dashboard based on auth status)
- [ ] T036 [US1] Add error handling and toast notifications for auth operations (invalid credentials, email already exists)

**Checkpoint**: At this point, User Story 1 should be fully functional - users can sign up, sign in, and access protected routes

---

## Phase 4: User Story 2 - Create and View Todos (Priority: P1) 🎯 MVP

**Goal**: Enable authenticated users to create todos with title/description and view their personal todo list in a card-based layout

**Independent Test**: Sign in, create multiple todos with various titles and descriptions, verify they appear in the list, refresh page and confirm todos persist, sign in as different user and verify data isolation

### Implementation for User Story 2

- [ ] T037 [P] [US2] Create Todo model in backend/src/models/todo.py (id, user_id, title, description, is_completed, created_at, updated_at)
- [ ] T038 [P] [US2] Create todo request schemas in backend/src/schemas/todo.py (TodoCreate, TodoUpdate)
- [ ] T039 [P] [US2] Create todo response schema in backend/src/schemas/todo.py (TodoResponse)
- [ ] T040 [US2] Implement GET /api/todos endpoint in backend/src/api/todos.py (list user's todos with user_id filtering)
- [ ] T041 [US2] Implement POST /api/todos endpoint in backend/src/api/todos.py (create todo for authenticated user, validate title)
- [ ] T042 [P] [US2] Create TodoCard component in frontend/src/components/todos/TodoCard.tsx (display title, description, created date)
- [ ] T043 [P] [US2] Create TodoList component in frontend/src/components/todos/TodoList.tsx (render list of TodoCard components)
- [ ] T044 [P] [US2] Create TodoForm component in frontend/src/components/todos/TodoForm.tsx (title/description inputs, create todo API call)
- [ ] T045 [US2] Create dashboard page in frontend/src/app/dashboard/page.tsx (fetch todos, render TodoList and TodoForm)
- [ ] T046 [US2] Implement optimistic UI updates in TodoForm (add todo to list immediately, rollback on error)
- [ ] T047 [US2] Add loading states during API calls in dashboard page
- [ ] T048 [US2] Add empty state UI in TodoList component (display message when no todos exist)
- [ ] T049 [US2] Add input validation in TodoForm (title required, max lengths: 200 chars title, 2000 chars description)
- [ ] T050 [US2] Add error handling and toast notifications for todo operations (validation errors, network failures)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - complete MVP with auth and todo creation/viewing

---

## Phase 5: User Story 3 - Mark Todos as Complete/Pending (Priority: P2)

**Goal**: Enable users to toggle todos between completed and pending states with visual feedback and persistence

**Independent Test**: Create todos, mark as complete (verify strikethrough/visual change), mark as pending again, refresh page and confirm status persists

### Implementation for User Story 3

- [ ] T051 [US3] Implement PATCH /api/todos/{id}/toggle endpoint in backend/src/api/todos.py (toggle is_completed, verify ownership)
- [ ] T052 [US3] Add completion toggle UI to TodoCard component in frontend/src/components/todos/TodoCard.tsx (checkbox, click handler)
- [ ] T053 [US3] Implement optimistic toggle in TodoCard (update UI immediately, rollback on error)
- [ ] T054 [US3] Add visual styling for completed todos in TodoCard (strikethrough text, different color/opacity)
- [ ] T055 [US3] Add error handling and toast notifications for toggle operations

**Checkpoint**: User Story 3 complete - users can now toggle todo completion status

---

## Phase 6: User Story 4 - Filter Todos by Status (Priority: P2)

**Goal**: Enable users to filter their todo list by All, Completed, or Pending status

**Independent Test**: Create mix of completed and pending todos, apply each filter (All/Completed/Pending), verify correct subset displays, perform actions (create/toggle) and confirm filter remains active

### Implementation for User Story 4

- [ ] T056 [US4] Update GET /api/todos endpoint in backend/src/api/todos.py to accept optional status query parameter (all/completed/pending)
- [ ] T057 [US4] Implement status filtering logic in GET /api/todos endpoint (filter by is_completed based on status param)
- [ ] T058 [P] [US4] Create TodoFilters component in frontend/src/components/todos/TodoFilters.tsx (All/Completed/Pending buttons)
- [ ] T059 [US4] Integrate TodoFilters into dashboard page in frontend/src/app/dashboard/page.tsx (manage filter state, refetch todos on filter change)
- [ ] T060 [US4] Add active filter visual indicator in TodoFilters component (highlight selected filter button)
- [ ] T061 [US4] Ensure filter persists during todo operations (create, toggle, delete)

**Checkpoint**: User Story 4 complete - users can now filter todos by status

---

## Phase 7: User Story 5 - Edit and Delete Todos (Priority: P3)

**Goal**: Enable users to edit todo title/description and permanently delete todos

**Independent Test**: Create todos, edit title and description (verify changes persist), delete todos (verify removal persists), test cancel edit (verify no changes saved)

### Implementation for User Story 5

- [ ] T062 [P] [US5] Implement PUT /api/todos/{id} endpoint in backend/src/api/todos.py (update todo, verify ownership, validate inputs)
- [ ] T063 [P] [US5] Implement DELETE /api/todos/{id} endpoint in backend/src/api/todos.py (delete todo, verify ownership)
- [ ] T064 [US5] Add edit mode to TodoCard component in frontend/src/components/todos/TodoCard.tsx (toggle between view/edit, inline editing)
- [ ] T065 [US5] Implement edit functionality in TodoCard (save changes API call, cancel button, validation)
- [ ] T066 [US5] Add delete button to TodoCard component with confirmation (prevent accidental deletion)
- [ ] T067 [US5] Implement optimistic updates for edit and delete operations (update UI immediately, rollback on error)
- [ ] T068 [US5] Add error handling and toast notifications for edit/delete operations

**Checkpoint**: All user stories complete - full feature set implemented

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final touches

- [ ] T069 [P] Create Navbar component in frontend/src/components/layout/Navbar.tsx (display user email, logout button)
- [ ] T070 Integrate Navbar into dashboard layout in frontend/src/app/dashboard/page.tsx
- [ ] T071 [P] Apply Tailwind CSS styling for modern look (soft colors, rounded cards, subtle shadows)
- [ ] T072 [P] Add hover and focus effects to all interactive elements (buttons, cards, inputs)
- [ ] T073 [P] Add smooth transitions and animations (fade in/out, slide effects)
- [ ] T074 [P] Ensure responsive design across mobile, tablet, and desktop (test all breakpoints)
- [ ] T075 [P] Add loading spinners for all async operations
- [ ] T076 [P] Implement proper error messages (user-friendly, non-technical)
- [ ] T077 [P] Add input sanitization on backend to prevent XSS attacks
- [ ] T078 [P] Verify JWT verification on all protected endpoints (security audit)
- [ ] T079 [P] Test edge cases (whitespace-only title, very long text, rapid actions, session expiry)
- [ ] T080 [P] Performance optimization (check with 100 todos per user)
- [ ] T081 [P] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] T082 Create backend/README.md with setup instructions
- [ ] T083 Create frontend/README.md with setup instructions
- [ ] T084 Validate against quickstart.md (ensure all setup steps work)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - US1 (Phase 3): Can start after Foundational - No dependencies on other stories
  - US2 (Phase 4): Can start after Foundational - No dependencies on other stories (but typically done after US1 for auth)
  - US3 (Phase 5): Depends on US2 (needs Todo model and list UI)
  - US4 (Phase 6): Depends on US2 (needs Todo list to filter)
  - US5 (Phase 7): Depends on US2 (needs Todo model and card UI)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent - Can start after Foundational
- **User Story 2 (P1)**: Independent - Can start after Foundational (but needs US1 for auth in practice)
- **User Story 3 (P2)**: Depends on US2 (extends todo functionality)
- **User Story 4 (P2)**: Depends on US2 (extends todo list)
- **User Story 5 (P3)**: Depends on US2 (extends todo CRUD)

### Within Each User Story

- Models before services
- Services before endpoints
- Backend endpoints before frontend components
- Core components before integration
- Story complete before moving to next priority

### Parallel Opportunities

**Phase 1 (Setup)**: Tasks T003-T009 can run in parallel (different files)

**Phase 2 (Foundational)**: Tasks T012-T021 can run in parallel (different files, independent infrastructure)

**Phase 3 (US1)**:
- T023-T025 can run in parallel (different schema files)
- T029-T032 can run in parallel (different frontend pages)

**Phase 4 (US2)**:
- T037-T039 can run in parallel (different schema files)
- T042-T044 can run in parallel (different components)

**Phase 5 (US3)**: Limited parallelization (extends existing files)

**Phase 6 (US4)**: T058 can be developed in parallel with backend changes

**Phase 7 (US5)**: T062-T063 can run in parallel (different endpoints)

**Phase 8 (Polish)**: Most tasks T069-T081 can run in parallel (different concerns)

---

## Parallel Example: User Story 1

```bash
# After Foundational phase completes, launch US1 models and schemas together:
Task T023: "Create User model in backend/src/models/user.py"
Task T024: "Create auth request schemas in backend/src/schemas/auth.py"
Task T025: "Create auth response schemas in backend/src/schemas/auth.py"

# Then launch frontend pages together:
Task T029: "Create SignUpForm component"
Task T030: "Create SignInForm component"
Task T031: "Create signup page"
Task T032: "Create signin page"
```

---

## Parallel Example: User Story 2

```bash
# Launch US2 models and schemas together:
Task T037: "Create Todo model in backend/src/models/todo.py"
Task T038: "Create todo request schemas"
Task T039: "Create todo response schema"

# Then launch frontend components together:
Task T042: "Create TodoCard component"
Task T043: "Create TodoList component"
Task T044: "Create TodoForm component"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Authentication)
4. Complete Phase 4: User Story 2 (Create and View Todos)
5. **STOP and VALIDATE**: Test US1 and US2 independently
6. Deploy/demo if ready - this is a complete MVP!

**MVP Delivers**: Users can sign up, sign in, create todos, and view their personal todo list

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (Auth working!)
3. Add User Story 2 → Test independently → Deploy/Demo (MVP complete!)
4. Add User Story 3 → Test independently → Deploy/Demo (Toggle completion!)
5. Add User Story 4 → Test independently → Deploy/Demo (Filtering!)
6. Add User Story 5 → Test independently → Deploy/Demo (Full CRUD!)
7. Add Polish → Final deployment

Each story adds value without breaking previous stories.

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Authentication)
   - Developer B: User Story 2 (Todo CRUD) - waits for US1 auth
3. After US1 and US2 complete:
   - Developer A: User Story 3 (Toggle)
   - Developer B: User Story 4 (Filter)
   - Developer C: User Story 5 (Edit/Delete)
4. Team completes Polish together

---

## Task Summary

**Total Tasks**: 84 tasks

**Tasks per Phase**:
- Phase 1 (Setup): 9 tasks
- Phase 2 (Foundational): 13 tasks
- Phase 3 (US1 - Authentication): 14 tasks
- Phase 4 (US2 - Create/View Todos): 14 tasks
- Phase 5 (US3 - Toggle Completion): 5 tasks
- Phase 6 (US4 - Filter Todos): 6 tasks
- Phase 7 (US5 - Edit/Delete): 7 tasks
- Phase 8 (Polish): 16 tasks

**Parallel Opportunities**: 35 tasks marked [P] can run in parallel within their phase

**MVP Scope**: Phases 1-4 (50 tasks) deliver complete MVP with authentication and todo management

**Independent Test Criteria**:
- US1: Create account, sign in, access dashboard, sign out, verify protection
- US2: Create todos, view list, verify persistence and data isolation
- US3: Toggle completion, verify visual feedback and persistence
- US4: Apply filters, verify correct subset displays
- US5: Edit todos, delete todos, verify changes persist

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Backend tasks generally precede frontend tasks for same feature
- All API endpoints require JWT authentication (enforced by middleware)
- All database queries must filter by user_id for data isolation
