# Data Model: Task Filtering and View Management

**Feature**: 001-task-filters
**Date**: 2026-02-09
**Status**: Completed

## Overview

This document defines the data structures, types, and state management for the task filtering feature. Since this is a frontend-only enhancement, all data models are TypeScript types and interfaces with no database schema changes.

---

## Core Types

### Filter Types

```typescript
/**
 * Available filter options for task list
 */
export type FilterType = 'all' | 'active' | 'completed';

/**
 * Filter option configuration
 */
export interface FilterOption {
  id: FilterType;
  label: string;
  icon?: React.ReactNode;
  description: string;
}

/**
 * Task count by filter type
 */
export interface TaskCounts {
  all: number;
  active: number;
  completed: number;
}
```

### Filter State

```typescript
/**
 * Complete filter state managed by useTaskFilter hook
 */
export interface FilterState {
  /** Currently active filter */
  currentFilter: FilterType;

  /** Filtered task list based on current filter */
  filteredTasks: Task[];

  /** Task counts for each filter option */
  counts: TaskCounts;

  /** Function to change active filter */
  setFilter: (filter: FilterType) => void;

  /** Whether filter state is loading from storage */
  isLoading: boolean;
}
```

### Storage Schema

```typescript
/**
 * LocalStorage key for filter preference
 */
export const STORAGE_KEYS = {
  FILTER_PREFERENCE: 'task-filter-preference',
  TASK_ORDER: 'task-order-preference', // Optional: for drag-and-drop
  THEME_PREFERENCE: 'theme', // Optional: managed by next-themes
} as const;

/**
 * Stored filter preference structure
 */
export interface StoredFilterPreference {
  filter: FilterType;
  timestamp: number; // When preference was last updated
}

/**
 * Stored task order structure (Optional - P3)
 */
export interface StoredTaskOrder {
  taskIds: number[]; // Array of task IDs in custom order
  timestamp: number;
}
```

---

## Filter Logic

### Filter Functions

```typescript
/**
 * Filter tasks based on filter type
 * @param tasks - Complete task list
 * @param filter - Filter type to apply
 * @returns Filtered task array
 */
export function filterTasks(tasks: Task[], filter: FilterType): Task[] {
  switch (filter) {
    case 'all':
      return tasks;
    case 'active':
      return tasks.filter(task => !task.is_completed);
    case 'completed':
      return tasks.filter(task => task.is_completed);
    default:
      return tasks;
  }
}

/**
 * Calculate task counts for all filter types
 * @param tasks - Complete task list
 * @returns Task counts object
 */
export function calculateTaskCounts(tasks: Task[]): TaskCounts {
  const active = tasks.filter(task => !task.is_completed).length;
  const completed = tasks.filter(task => task.is_completed).length;

  return {
    all: tasks.length,
    active,
    completed,
  };
}

/**
 * Get empty state message for current filter
 * @param filter - Current filter type
 * @returns User-friendly empty state message
 */
export function getEmptyStateMessage(filter: FilterType): string {
  switch (filter) {
    case 'all':
      return "No tasks yet. Create your first task to get started!";
    case 'active':
      return "No active tasks. All tasks are completed!";
    case 'completed':
      return "No completed tasks yet. Mark a task as complete to see it here.";
    default:
      return "No tasks found.";
  }
}
```

### Filter Configuration

```typescript
/**
 * Available filter options with metadata
 */
export const FILTER_OPTIONS: FilterOption[] = [
  {
    id: 'all',
    label: 'All',
    description: 'Show all tasks',
  },
  {
    id: 'active',
    label: 'Active',
    description: 'Show incomplete tasks',
  },
  {
    id: 'completed',
    label: 'Completed',
    description: 'Show completed tasks',
  },
];

/**
 * Default filter when no preference is stored
 */
export const DEFAULT_FILTER: FilterType = 'all';
```

---

## State Management

### Hook State Structure

```typescript
/**
 * Internal state managed by useTaskFilter hook
 */
interface UseTaskFilterState {
  // Current filter selection
  filter: FilterType;

  // Whether we're loading filter preference from storage
  isLoadingPreference: boolean;
}

/**
 * Hook return value
 */
interface UseTaskFilterReturn {
  // Current active filter
  filter: FilterType;

  // Change filter function
  setFilter: (filter: FilterType) => void;

  // Filtered task list
  filteredTasks: Task[];

  // Task counts for all filters
  counts: TaskCounts;

  // Loading state
  isLoading: boolean;
}
```

### State Transitions

```
Initial State:
  filter: 'all' (or loaded from localStorage)
  isLoading: true

↓ (localStorage loaded)

Ready State:
  filter: <stored preference or 'all'>
  isLoading: false

↓ (user clicks filter button)

Filter Change:
  filter: <new filter>
  filteredTasks: <recalculated>
  counts: <unchanged>
  → Save to localStorage

↓ (task created/deleted/toggled)

Count Update:
  filter: <unchanged>
  filteredTasks: <recalculated>
  counts: <recalculated>
```

---

## Optional: Drag-and-Drop Data Model (P3)

### Task Order Structure

```typescript
/**
 * Task with order position
 */
export interface OrderedTask extends Task {
  order: number; // Position in custom order (0-indexed)
}

/**
 * Drag-and-drop state
 */
export interface DragState {
  /** ID of task being dragged */
  activeId: number | null;

  /** ID of task being hovered over */
  overId: number | null;

  /** Whether drag is in progress */
  isDragging: boolean;
}

/**
 * Reorder tasks based on drag-and-drop operation
 * @param tasks - Current task list
 * @param activeId - ID of dragged task
 * @param overId - ID of drop target task
 * @returns Reordered task list
 */
export function reorderTasks(
  tasks: Task[],
  activeId: number,
  overId: number
): Task[] {
  const oldIndex = tasks.findIndex(task => task.id === activeId);
  const newIndex = tasks.findIndex(task => task.id === overId);

  if (oldIndex === -1 || newIndex === -1) return tasks;

  const reordered = [...tasks];
  const [movedTask] = reordered.splice(oldIndex, 1);
  reordered.splice(newIndex, 0, movedTask);

  return reordered;
}

/**
 * Save task order to localStorage
 * @param tasks - Ordered task list
 */
export function saveTaskOrder(tasks: Task[]): void {
  const order: StoredTaskOrder = {
    taskIds: tasks.map(task => task.id),
    timestamp: Date.now(),
  };

  try {
    localStorage.setItem(STORAGE_KEYS.TASK_ORDER, JSON.stringify(order));
  } catch (error) {
    console.warn('Failed to save task order:', error);
  }
}

/**
 * Load task order from localStorage and apply to task list
 * @param tasks - Unordered task list
 * @returns Ordered task list
 */
export function loadTaskOrder(tasks: Task[]): Task[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TASK_ORDER);
    if (!stored) return tasks;

    const order: StoredTaskOrder = JSON.parse(stored);

    // Create a map for quick lookup
    const taskMap = new Map(tasks.map(task => [task.id, task]));

    // Reorder based on stored order
    const ordered: Task[] = [];
    for (const id of order.taskIds) {
      const task = taskMap.get(id);
      if (task) {
        ordered.push(task);
        taskMap.delete(id);
      }
    }

    // Append any new tasks not in stored order
    ordered.push(...Array.from(taskMap.values()));

    return ordered;
  } catch (error) {
    console.warn('Failed to load task order:', error);
    return tasks;
  }
}
```

---

## Optional: Theme Data Model (P3)

### Theme Types

```typescript
/**
 * Available theme options
 */
export type ThemeType = 'light' | 'dark' | 'system';

/**
 * Theme configuration
 */
export interface ThemeConfig {
  /** Current theme */
  theme: ThemeType;

  /** Resolved theme (system preference resolved) */
  resolvedTheme: 'light' | 'dark';

  /** Change theme function */
  setTheme: (theme: ThemeType) => void;
}
```

**Note**: Theme state is managed by `next-themes` package, not custom implementation.

---

## Validation Rules

### Filter Validation

```typescript
/**
 * Validate filter type
 * @param filter - Filter value to validate
 * @returns True if valid filter type
 */
export function isValidFilter(filter: unknown): filter is FilterType {
  return (
    typeof filter === 'string' &&
    ['all', 'active', 'completed'].includes(filter)
  );
}

/**
 * Safely parse filter from storage
 * @param stored - Stored filter value
 * @returns Valid filter or default
 */
export function parseStoredFilter(stored: string | null): FilterType {
  if (!stored) return DEFAULT_FILTER;

  try {
    const parsed = JSON.parse(stored);
    if (isValidFilter(parsed)) return parsed;
  } catch {
    // Invalid JSON, try as plain string
    if (isValidFilter(stored)) return stored as FilterType;
  }

  return DEFAULT_FILTER;
}
```

---

## Performance Considerations

### Memoization Strategy

```typescript
/**
 * Memoized filter function (used in useTaskFilter hook)
 */
const filteredTasks = useMemo(
  () => filterTasks(tasks, filter),
  [tasks, filter] // Only recalculate when tasks or filter changes
);

/**
 * Memoized count calculation (used in useTaskFilter hook)
 */
const counts = useMemo(
  () => calculateTaskCounts(tasks),
  [tasks] // Only recalculate when tasks change, not filter
);
```

### Update Frequency

- **Filter Change**: Immediate (user interaction)
- **Count Update**: On task mutation (create, delete, toggle)
- **Storage Sync**: Debounced (300ms after filter change)
- **Task Reorder** (Optional): On drag end (not during drag)

---

## Data Flow Diagram

```
User Action (Click Filter)
    ↓
setFilter('active')
    ↓
Update State (filter = 'active')
    ↓
Trigger useMemo (filterTasks)
    ↓
Re-render with filteredTasks
    ↓
Save to localStorage (async)

---

Task Mutation (Create/Delete/Toggle)
    ↓
Update tasks array
    ↓
Trigger useMemo (filterTasks + calculateCounts)
    ↓
Re-render with new filteredTasks and counts
    ↓
Filter state unchanged (persists)
```

---

## Summary

**Core Data Structures**:
- `FilterType`: Union type for filter options
- `FilterState`: Complete filter state interface
- `TaskCounts`: Count object for all filters
- `StoredFilterPreference`: localStorage schema

**Key Functions**:
- `filterTasks()`: Apply filter to task list
- `calculateTaskCounts()`: Compute counts for all filters
- `getEmptyStateMessage()`: Get contextual empty state text

**Optional Structures** (P3):
- `OrderedTask`: Task with order position
- `DragState`: Drag-and-drop state
- `ThemeType`: Theme options (managed by next-themes)

**Performance**:
- Memoized filtering and counting
- Debounced storage writes
- Minimal re-renders

**Next Step**: Create `quickstart.md` with component architecture and implementation guide
