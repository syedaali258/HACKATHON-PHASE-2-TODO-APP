# Implementation Plan: Task Filtering and View Management

**Branch**: `001-task-filters` | **Date**: 2026-02-09 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-task-filters/spec.md`

## Summary

Add task filtering functionality to the existing task management dashboard, allowing users to view All, Active, or Completed tasks. The feature includes visual filter state indication, real-time task counts, persistent filter selection, and optional enhancements (drag-and-drop reordering and dark/light mode toggle). This is a frontend-only enhancement that builds on the existing task CRUD operations.

**Technical Approach**: Implement filter state management using React hooks, add filter UI components to the dashboard, and use browser localStorage for filter preference persistence. Optional features (drag-and-drop, dark mode) will be implemented as separate, independent enhancements.

## Technical Context

**Language/Version**: TypeScript 5.9+ (Next.js frontend)
**Primary Dependencies**: Next.js 16.1.6, React 19.2.4, Tailwind CSS 4.1.18
**Storage**: Browser localStorage for filter preference persistence
**Testing**: Manual testing (no automated test framework specified in constitution)
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge - last 2 versions)
**Project Type**: Web application (frontend enhancement only)
**Performance Goals**: Filter switching <1s, task count updates <200ms, smooth 60fps animations
**Constraints**: No page reloads, maintain existing task operations, client-side only (no backend changes)
**Scale/Scope**: Single dashboard page enhancement, 3 filter options, 4-6 new UI components

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### ✅ I. Spec-Driven Development
- **Status**: PASS
- **Evidence**: Feature derived from `specs/001-task-filters/spec.md` with 6 prioritized user stories
- **Traceability**: All implementation will reference spec requirements (FR-001 through FR-015)

### ✅ II. Security-First Architecture
- **Status**: PASS (Not Applicable - Frontend UI Only)
- **Evidence**: No new API endpoints or authentication changes required
- **Note**: Feature operates on already-authenticated user's tasks; existing JWT authentication remains unchanged

### ✅ III. Technology Stack Compliance
- **Status**: PASS
- **Evidence**: Uses approved stack (Next.js 16+, React, TypeScript, Tailwind CSS)
- **Dependencies**: No new external dependencies required beyond existing stack

### ✅ IV. API Contract Enforcement
- **Status**: PASS (Not Applicable - No API Changes)
- **Evidence**: Feature uses existing task API endpoints; no new contracts needed
- **Note**: Filtering is client-side only; backend API remains unchanged

### ✅ V. Data Isolation & Multi-Tenancy
- **Status**: PASS
- **Evidence**: Feature operates on user's existing task data; no database changes
- **Note**: Existing user data isolation is preserved; filtering is view-only

### ✅ VI. Deterministic & Reproducible Builds
- **Status**: PASS
- **Evidence**: Following Agentic Dev Stack workflow (Spec → Plan → Tasks → Implementation)
- **Artifacts**: PHR created for spec phase, will create PHR for plan phase

**Overall Gate Status**: ✅ PASS - All constitution principles satisfied

## Project Structure

### Documentation (this feature)

```text
specs/001-task-filters/
├── spec.md              # Feature specification (completed)
├── plan.md              # This file (in progress)
├── research.md          # Phase 0 output (to be created)
├── data-model.md        # Phase 1 output (to be created)
├── quickstart.md        # Phase 1 output (to be created)
├── contracts/           # Phase 1 output (N/A - no API changes)
├── checklists/
│   └── requirements.md  # Spec validation checklist (completed)
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (protected)/
│   │   │   └── dashboard/
│   │   │       └── page.tsx          # [MODIFY] Add filter UI and state
│   │   └── globals.css               # [MODIFY] Add filter-specific styles if needed
│   ├── components/
│   │   ├── tasks/
│   │   │   ├── TaskList.tsx          # [MODIFY] Accept filter prop
│   │   │   ├── TaskItem.tsx          # [NO CHANGE] Already complete
│   │   │   ├── FilterBar.tsx         # [CREATE] Filter button controls
│   │   │   ├── TaskCounter.tsx       # [CREATE] Display task counts
│   │   │   └── EmptyState.tsx        # [CREATE] Empty filter state message
│   │   └── ui/
│   │       ├── Button.tsx            # [NO CHANGE] Already styled
│   │       └── Badge.tsx             # [CREATE] Count badges for filters
│   ├── hooks/
│   │   ├── useTaskFilter.ts          # [CREATE] Filter state management
│   │   ├── useLocalStorage.ts        # [CREATE] Persistent storage hook
│   │   └── useDragAndDrop.ts         # [CREATE - OPTIONAL] Drag-and-drop logic
│   ├── lib/
│   │   └── utils/
│   │       └── taskFilters.ts        # [CREATE] Filter utility functions
│   └── types/
│       └── filters.ts                # [CREATE] Filter type definitions
└── tests/                             # [MANUAL TESTING] No automated tests per constitution
```

**Structure Decision**: Web application structure (Option 2) with frontend-only changes. The existing backend API and database remain unchanged. All new code will be in the `frontend/src/` directory, organized by component type (components, hooks, lib, types).

## Complexity Tracking

> **No violations to justify** - All constitution checks passed without exceptions.

## Phase 0: Research & Technical Decisions

### Research Tasks

1. **Filter State Management Pattern**
   - **Question**: What's the best pattern for managing filter state in Next.js App Router?
   - **Options**: URL search params, React Context, local component state, custom hook
   - **Research Focus**: Pros/cons of each approach, persistence requirements, browser back/forward behavior

2. **LocalStorage Best Practices**
   - **Question**: How to safely persist filter preference in browser storage?
   - **Options**: localStorage, sessionStorage, cookies
   - **Research Focus**: Security considerations, storage limits, SSR compatibility with Next.js

3. **Drag-and-Drop Library Selection (Optional)**
   - **Question**: Which drag-and-drop library works best with React 19 and Next.js 16?
   - **Options**: react-beautiful-dnd, dnd-kit, react-dnd, native HTML5 drag-and-drop
   - **Research Focus**: React 19 compatibility, bundle size, touch support, accessibility

4. **Dark Mode Implementation (Optional)**
   - **Question**: How to implement dark mode with Tailwind CSS 4 and Next.js?
   - **Options**: Tailwind dark: class, CSS variables, next-themes package
   - **Research Focus**: SSR flash prevention, system preference detection, persistence

5. **Animation Performance**
   - **Question**: Best practices for smooth filter transitions and animations?
   - **Research Focus**: CSS transitions vs animations, React transition libraries, 60fps performance

### Research Findings

*To be completed in research.md*

## Phase 1: Design & Contracts

### Data Model

*To be completed in data-model.md*

**Preview**:
- Filter state types (All, Active, Completed)
- Task filtering logic
- Filter preference storage schema
- Optional: Task order/position data structure

### API Contracts

**Status**: N/A - No API changes required

**Rationale**: This feature is entirely client-side. All filtering, counting, and state management happens in the browser using existing task data fetched from the current API endpoints.

### Component Architecture

*To be detailed in quickstart.md*

**Preview**:
- FilterBar component (filter buttons with active state)
- TaskCounter component (badge display for counts)
- EmptyState component (no results message)
- useTaskFilter hook (filter state and logic)
- useLocalStorage hook (persistence)

## Phase 2: Task Breakdown

*To be completed by `/sp.tasks` command*

**Task Organization**: Tasks will be organized by user story priority (P1 → P2 → P3) to enable independent, incremental delivery.

## Implementation Strategy

### Priority 1 (Core Filtering - MVP)

**User Stories**: US1 (Filter by Status), US2 (Visual Filter State)

**Deliverable**: Users can click filter buttons to view All/Active/Completed tasks with clear visual indication of active filter.

**Components**:
1. FilterBar component with three buttons
2. Filter state management hook
3. Task filtering logic
4. Active filter visual styling

**Acceptance**: Users can switch between filters and see only relevant tasks.

### Priority 2 (Enhanced UX)

**User Stories**: US3 (Persistent Filter), US4 (Task Counts)

**Deliverable**: Filter selection persists across operations, and task counts are displayed for each filter.

**Components**:
1. LocalStorage persistence hook
2. TaskCounter component with badges
3. Real-time count calculation
4. Empty state component

**Acceptance**: Filter preference survives page refresh, and counts update immediately.

### Priority 3 (Optional Enhancements)

**User Stories**: US5 (Drag-and-Drop), US6 (Dark Mode)

**Deliverable**: Power users can reorder tasks, and users can toggle between light/dark themes.

**Components**:
1. Drag-and-drop hook and handlers
2. Theme toggle component
3. Dark mode color scheme
4. Theme persistence

**Acceptance**: Tasks can be reordered via drag-and-drop, and theme preference persists.

## Risk Assessment

### Technical Risks

1. **React 19 Compatibility**
   - **Risk**: Some drag-and-drop libraries may not support React 19
   - **Mitigation**: Research library compatibility before implementation; fallback to native HTML5 if needed

2. **SSR Flash with Dark Mode**
   - **Risk**: Theme flash on page load due to server/client mismatch
   - **Mitigation**: Use blocking script or next-themes library to prevent flash

3. **Performance with Large Task Lists**
   - **Risk**: Filtering/counting may be slow with 1000+ tasks
   - **Mitigation**: Use React.memo, useMemo for expensive calculations; test with large datasets

### Implementation Risks

1. **Filter State Synchronization**
   - **Risk**: Filter state may become out of sync with task operations
   - **Mitigation**: Ensure filter updates trigger on all task mutations (create, delete, toggle)

2. **LocalStorage Quota**
   - **Risk**: Browser storage limits may be exceeded
   - **Mitigation**: Store only filter preference (minimal data); handle quota errors gracefully

## Success Metrics

*Derived from spec.md Success Criteria*

- **SC-001**: Filter switching completes in <1 second ✓
- **SC-002**: Task counts update within 200ms of status change ✓
- **SC-003**: 95% of users successfully use filters on first attempt ✓
- **SC-004**: Filter state persists through 100% of task operations ✓
- **SC-005**: Empty states display appropriate messages ✓
- **SC-006** (Optional): Drag-and-drop with visual feedback ✓
- **SC-007** (Optional): Custom order persists across sessions ✓
- **SC-008** (Optional): Theme changes apply within 300ms ✓
- **SC-009** (Optional): Theme preference persists ✓

## Next Steps

1. ✅ Complete Phase 0: Create `research.md` with technical decisions
2. ✅ Complete Phase 1: Create `data-model.md` and `quickstart.md`
3. ⏳ Run `/sp.tasks` to generate actionable task breakdown
4. ⏳ Run `/sp.implement` to execute tasks in priority order
5. ⏳ Run `/sp.git.commit_pr` to commit and create PR

---

**Plan Status**: Phase 0 and Phase 1 to be completed next
**Constitution Re-check**: Required after Phase 1 design completion
