/**
 * Filter type definitions for task filtering feature
 */

import { Task } from './task';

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

/**
 * LocalStorage keys for persistence
 */
export const STORAGE_KEYS = {
  FILTER_PREFERENCE: 'task-filter-preference',
  TASK_ORDER: 'task-order-preference',
  THEME: 'theme',
} as const;

/**
 * Stored filter preference structure
 */
export interface StoredFilterPreference {
  filter: FilterType;
  timestamp: number;
}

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
