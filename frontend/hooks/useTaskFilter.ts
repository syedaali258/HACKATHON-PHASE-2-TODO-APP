/**
 * useTaskFilter hook - Core filter state management
 * Manages filter selection, filtered task list, and task counts
 */

'use client';

import { useMemo } from 'react';
import { Task } from '@/types/task';
import { FilterType, TaskCounts, DEFAULT_FILTER } from '@/types/filters';
import { filterTasks, calculateTaskCounts } from '@/lib/utils/taskFilters';
import { useLocalStorage } from './useLocalStorage';

/**
 * Hook return value
 */
interface UseTaskFilterReturn {
  /** Current active filter */
  filter: FilterType;

  /** Change filter function */
  setFilter: (filter: FilterType) => void;

  /** Filtered task list */
  filteredTasks: Task[];

  /** Task counts for all filters */
  counts: TaskCounts;

  /** Loading state */
  isLoading: boolean;
}

/**
 * Custom hook for task filtering with persistence
 * @param tasks - Complete task list
 * @returns Filter state and controls
 */
export function useTaskFilter(tasks: Task[]): UseTaskFilterReturn {
  // Persist filter preference to localStorage
  const [filter, setFilter] = useLocalStorage<FilterType>(
    'task-filter-preference',
    DEFAULT_FILTER
  );

  // Memoize filtered tasks - only recalculate when tasks or filter changes
  const filteredTasks = useMemo(
    () => filterTasks(tasks, filter),
    [tasks, filter]
  );

  // Memoize task counts - only recalculate when tasks change
  const counts = useMemo(
    () => calculateTaskCounts(tasks),
    [tasks]
  );

  return {
    filter,
    setFilter,
    filteredTasks,
    counts,
    isLoading: false, // Will be used for async operations if needed
  };
}
