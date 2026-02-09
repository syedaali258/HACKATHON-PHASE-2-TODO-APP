# Tasks: Task Filtering and View Management

**Input**: Design documents from `/specs/001-task-filters/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md

**Tests**: No automated tests requested - manual testing only per constitution

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `frontend/src/` for all frontend code
- All tasks are frontend-only (no backend changes)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create foundational types and utilities needed by all user stories

- [x] T001 [P] Create filter type definitions in frontend/src/types/filters.ts
- [x] T002 [P] Create filter utility functions in frontend/src/lib/utils/taskFilters.ts
- [x] T003 [P] Create useLocalStorage hook in frontend/src/hooks/useLocalStorage.ts

**Checkpoint**: Foundation types and utilities ready for user story implementation

---

## Phase 2: User Story 1 - Filter Tasks by Status (Priority: P1) 🎯 MVP

**Goal**: Users can click filter buttons to view All, Active, or Completed tasks with immediate filtering

**Independent Test**: Create 10 tasks (5 completed, 5 active), click "Active" filter, verify only 5 incomplete tasks display. Click "All", verify all 10 display. Click "Completed", verify only 5 completed tasks display.

### Implementation for User Story 1

- [x] T004 [US1] Create useTaskFilter hook in frontend/src/hooks/useTaskFilter.ts
- [x] T005 [P] [US1] Create FilterBar component in frontend/src/components/tasks/FilterBar.tsx
- [x] T006 [P] [US1] Create EmptyState component in frontend/src/components/tasks/EmptyState.tsx
- [x] T007 [US1] Modify TaskList component to accept and use filteredTasks prop in frontend/src/components/tasks/TaskList.tsx
- [x] T008 [US1] Integrate filter UI and state into dashboard page in frontend/src/app/(protected)/dashboard/page.tsx

**Checkpoint**: At this point, users can filter tasks by All/Active/Completed and see appropriate results. This is the MVP!

---

## Phase 3: User Story 2 - Visual Filter State Indication (Priority: P1)

**Goal**: Active filter button is visually distinct so users always know which filter is applied

**Independent Test**: Click each filter button and verify the active one has distinct styling (gradient background, different color, or highlighted state). Default should be "All" filter active on page load.

### Implementation for User Story 2

- [x] T009 [US2] Add active state styling to FilterBar component in frontend/src/components/tasks/FilterBar.tsx
- [x] T010 [US2] Update dashboard to pass current filter state to FilterBar in frontend/src/app/(protected)/dashboard/page.tsx
- [x] T011 [US2] Add CSS transitions for filter button state changes in frontend/src/app/globals.css (if needed)

**Checkpoint**: Active filter is clearly visible with distinct styling. Users can see which filter is currently applied.

---

## Phase 4: User Story 3 - Persistent Filter Selection (Priority: P2)

**Goal**: Filter preference persists across page refreshes and task operations (create, edit, delete, toggle)

**Independent Test**: Select "Active" filter, refresh page, verify "Active" filter is still selected. Create a task, verify filter remains "Active". Delete a task, verify filter remains "Active".

### Implementation for User Story 3

- [x] T012 [US3] Add localStorage persistence to useTaskFilter hook in frontend/src/hooks/useTaskFilter.ts
- [x] T013 [US3] Ensure filter state persists through task mutations in frontend/src/app/(protected)/dashboard/page.tsx
- [x] T014 [US3] Add SSR safety checks for localStorage access in frontend/src/hooks/useLocalStorage.ts

**Checkpoint**: Filter preference survives page refreshes and all task operations. User experience is seamless.

---

## Phase 5: User Story 4 - Task Count Display (Priority: P2)

**Goal**: Each filter button displays the count of tasks in that category (All: 10, Active: 7, Completed: 3)

**Independent Test**: With 10 tasks (7 active, 3 completed), verify filter buttons show correct counts. Mark a task complete, verify Active count decreases by 1 and Completed increases by 1. Create a task, verify All and Active counts increase by 1.

### Implementation for User Story 4

- [x] T015 [P] [US4] Create Badge component for count display in frontend/src/components/ui/Badge.tsx
- [x] T016 [US4] Add task count calculation to useTaskFilter hook in frontend/src/hooks/useTaskFilter.ts
- [x] T017 [US4] Integrate count badges into FilterBar component in frontend/src/components/tasks/FilterBar.tsx
- [x] T018 [US4] Ensure counts update in real-time on task mutations in frontend/src/app/(protected)/dashboard/page.tsx

**Checkpoint**: All filter buttons display accurate, real-time task counts. Users can see their workload at a glance.

---

## Phase 6: User Story 5 - Drag-and-Drop Task Reordering (Priority: P3 - Optional)

**Goal**: Users can drag tasks to reorder them, with custom order persisting across page refreshes

**Independent Test**: Drag a task from position 1 to position 5, verify it moves and other tasks shift. Refresh page, verify custom order is preserved. Drag within filtered view (Active only), verify only visible tasks reorder.

**Note**: This is an optional enhancement. Implement only if P1-P2 stories are complete and time permits.

### Implementation for User Story 5

- [ ] T019 [US5] Install @dnd-kit/core and @dnd-kit/sortable packages in frontend/
- [ ] T020 [P] [US5] Create useDragAndDrop hook in frontend/src/hooks/useDragAndDrop.ts
- [ ] T021 [US5] Add drag-and-drop functionality to TaskList component in frontend/src/components/tasks/TaskList.tsx
- [ ] T022 [US5] Add drag-and-drop functionality to TaskItem component in frontend/src/components/tasks/TaskItem.tsx
- [ ] T023 [US5] Add task order persistence to useTaskFilter hook in frontend/src/hooks/useTaskFilter.ts
- [ ] T024 [US5] Add visual drag feedback and drop zone indicators in frontend/src/app/globals.css

**Checkpoint**: Users can reorder tasks via drag-and-drop with smooth animations and persistent order.

---

## Phase 7: User Story 6 - Dark/Light Mode Toggle (Priority: P3 - Optional)

**Goal**: Users can toggle between light and dark themes with preference persisting across sessions

**Independent Test**: Click theme toggle, verify entire UI switches to dark mode with appropriate colors. Refresh page, verify dark mode is still active. Toggle back to light mode, verify all elements adapt correctly.

**Note**: This is an optional enhancement. Implement only if P1-P2 stories are complete and time permits.

### Implementation for User Story 6

- [ ] T025 [US6] Install next-themes package in frontend/
- [ ] T026 [US6] Add ThemeProvider to root layout in frontend/src/app/layout.tsx
- [ ] T027 [P] [US6] Create ThemeToggle component in frontend/src/components/ui/ThemeToggle.tsx
- [ ] T028 [US6] Add dark mode color variants to Tailwind config in frontend/tailwind.config.js
- [ ] T029 [US6] Add dark mode styles to all components in frontend/src/components/
- [ ] T030 [US6] Integrate ThemeToggle into dashboard header in frontend/src/app/(protected)/dashboard/page.tsx
- [ ] T031 [US6] Test dark mode contrast ratios for accessibility (WCAG AA compliance)

**Checkpoint**: Complete dark/light mode implementation with smooth transitions and persistent preference.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final refinements and optimizations across all implemented stories

- [x] T032 [P] Add smooth CSS transitions for filter changes in frontend/src/app/globals.css
- [x] T033 [P] Optimize filter performance with React.memo and useMemo in frontend/src/hooks/useTaskFilter.ts
- [x] T034 [P] Add loading states for filter initialization in frontend/src/components/tasks/FilterBar.tsx
- [x] T035 [P] Verify responsive design on mobile devices (320px to 4K)
- [x] T036 [P] Test keyboard accessibility for filter controls
- [x] T037 [P] Add ARIA labels for screen reader support in frontend/src/components/tasks/FilterBar.tsx
- [x] T038 Code cleanup and remove console.logs across all new files
- [x] T039 Verify all success criteria from spec.md are met

**Checkpoint**: Feature is polished, accessible, and ready for production

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **User Story 1 (Phase 2)**: Depends on Setup completion - This is the MVP
- **User Story 2 (Phase 3)**: Depends on User Story 1 completion (modifies FilterBar)
- **User Story 3 (Phase 4)**: Depends on User Story 1 completion (modifies useTaskFilter)
- **User Story 4 (Phase 5)**: Depends on User Story 1 completion (modifies FilterBar and useTaskFilter)
- **User Story 5 (Phase 6)**: Optional - Depends on User Stories 1-4 completion
- **User Story 6 (Phase 7)**: Optional - Independent of other stories, can be done anytime
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Setup - No dependencies on other stories ✅ MVP
- **User Story 2 (P1)**: Depends on US1 (modifies same components)
- **User Story 3 (P2)**: Depends on US1 (extends useTaskFilter hook)
- **User Story 4 (P2)**: Depends on US1 (extends FilterBar and useTaskFilter)
- **User Story 5 (P3)**: Optional - Depends on US1-4 completion
- **User Story 6 (P3)**: Optional - Independent, can be done in parallel with others

### Within Each User Story

- Setup tasks (T001-T003) can all run in parallel [P]
- Within US1: T005 and T006 can run in parallel [P] after T004 completes
- Within US4: T015 can run in parallel [P] with T016
- Within US5: T020 can run in parallel [P] with T019 completion
- Within US6: T027 and T028 can run in parallel [P] after T026 completes

### Parallel Opportunities

- All Setup tasks (T001, T002, T003) can run in parallel
- US1: T005 (FilterBar) and T006 (EmptyState) can run in parallel
- US4: T015 (Badge) can run in parallel with T016 (count logic)
- US6: T027 (ThemeToggle) and T028 (Tailwind config) can run in parallel
- Polish tasks (T032-T037) can all run in parallel

---

## Parallel Example: Setup Phase

```bash
# Launch all setup tasks together:
Task: "Create filter type definitions in frontend/src/types/filters.ts"
Task: "Create filter utility functions in frontend/src/lib/utils/taskFilters.ts"
Task: "Create useLocalStorage hook in frontend/src/hooks/useLocalStorage.ts"
```

## Parallel Example: User Story 1

```bash
# After T004 completes, launch these together:
Task: "Create FilterBar component in frontend/src/components/tasks/FilterBar.tsx"
Task: "Create EmptyState component in frontend/src/components/tasks/EmptyState.tsx"
```

## Parallel Example: User Story 4

```bash
# Launch these together:
Task: "Create Badge component in frontend/src/components/ui/Badge.tsx"
Task: "Add task count calculation to useTaskFilter hook"
```

---

## Implementation Strategy

### MVP First (User Stories 1 & 2 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: User Story 1 (T004-T008) - Core filtering
3. Complete Phase 3: User Story 2 (T009-T011) - Visual indication
4. **STOP and VALIDATE**: Test filtering with visual feedback
5. Deploy/demo if ready - This is a functional MVP!

### Incremental Delivery

1. Complete Setup → Foundation ready
2. Add User Story 1 → Test independently → Core filtering works! (MVP)
3. Add User Story 2 → Test independently → Visual feedback added
4. Add User Story 3 → Test independently → Persistence added
5. Add User Story 4 → Test independently → Counts displayed
6. (Optional) Add User Story 5 → Test independently → Drag-and-drop works
7. (Optional) Add User Story 6 → Test independently → Dark mode works
8. Each story adds value without breaking previous stories

### Recommended Approach

**Phase 1 (MVP)**: Complete User Stories 1 & 2 (P1 priority)
- Delivers core filtering functionality with visual feedback
- Users can immediately benefit from focused task views
- Estimated: 8 tasks (T001-T011)

**Phase 2 (Enhanced UX)**: Add User Stories 3 & 4 (P2 priority)
- Adds persistence and count display
- Significantly improves user experience
- Estimated: 7 tasks (T012-T018)

**Phase 3 (Optional)**: Add User Stories 5 & 6 (P3 priority)
- Power user features (drag-and-drop, dark mode)
- Implement only if time permits
- Estimated: 13 tasks (T019-T031)

**Phase 4 (Polish)**: Complete Phase 8
- Final refinements and accessibility
- Estimated: 8 tasks (T032-T039)

---

## Task Summary

**Total Tasks**: 39 tasks
- Setup: 3 tasks
- User Story 1 (P1): 5 tasks
- User Story 2 (P1): 3 tasks
- User Story 3 (P2): 3 tasks
- User Story 4 (P2): 4 tasks
- User Story 5 (P3 - Optional): 6 tasks
- User Story 6 (P3 - Optional): 7 tasks
- Polish: 8 tasks

**MVP Scope** (Recommended): 11 tasks (T001-T011)
- Delivers core filtering with visual feedback
- Fully functional and testable
- Can be deployed independently

**Parallel Opportunities**: 12 tasks marked [P] can run in parallel with others

**Independent Test Criteria**: Each user story has clear acceptance criteria from spec.md

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- No automated tests per constitution - manual testing only
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Optional stories (US5, US6) can be skipped if time is limited
- Focus on MVP first (US1 + US2) for maximum value delivery
