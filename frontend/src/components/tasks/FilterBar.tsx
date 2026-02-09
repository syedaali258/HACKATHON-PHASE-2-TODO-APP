/**
 * FilterBar component - Filter button controls
 * Displays filter options and handles filter selection
 */

'use client';

import { FilterType, FILTER_OPTIONS } from '@/types/filters';

interface FilterBarProps {
  /** Current active filter */
  currentFilter: FilterType;

  /** Function to change filter */
  onFilterChange: (filter: FilterType) => void;

  /** Task counts for each filter (optional, will be added in Phase 5) */
  counts?: {
    all: number;
    active: number;
    completed: number;
  };
}

export default function FilterBar({ currentFilter, onFilterChange, counts }: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2 sm:gap-3">
      {FILTER_OPTIONS.map((option) => {
        const isActive = currentFilter === option.id;
        const count = counts?.[option.id];

        return (
          <button
            key={option.id}
            onClick={() => onFilterChange(option.id)}
            className={`
              px-4 py-2 rounded-xl font-semibold transition-all duration-200
              ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                  : 'bg-white/80 text-gray-700 hover:bg-white hover:shadow-md hover:scale-102'
              }
            `}
            aria-label={`Filter by ${option.label}`}
            aria-pressed={isActive}
          >
            <span className="flex items-center gap-2">
              {option.label}
              {count !== undefined && (
                <span
                  className={`
                    px-2 py-0.5 rounded-full text-xs font-bold
                    ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }
                  `}
                >
                  {count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
