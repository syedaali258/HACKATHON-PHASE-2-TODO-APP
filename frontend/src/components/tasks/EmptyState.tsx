/**
 * EmptyState component - Empty filter state message
 * Displays contextual message when no tasks match the current filter
 */

'use client';

import { FilterType } from '@/types/filters';
import { getEmptyStateMessage } from '@/lib/utils/taskFilters';

interface EmptyStateProps {
  /** Current filter type */
  filter: FilterType;

  /** Optional custom message */
  message?: string;

  /** Optional action button */
  onAction?: () => void;

  /** Optional action button label */
  actionLabel?: string;
}

export default function EmptyState({ filter, message, onAction, actionLabel }: EmptyStateProps) {
  const displayMessage = message || getEmptyStateMessage(filter);

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center border border-gray-100">
      <div className="inline-block p-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-6">
        <svg
          className="h-16 w-16 text-indigo-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      </div>

      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        {filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
      </h3>

      <p className="text-base text-gray-600 mb-6 max-w-md mx-auto">
        {displayMessage}
      </p>

      {onAction && actionLabel && (
        <button
          onClick={onAction}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {actionLabel}
          </span>
        </button>
      )}
    </div>
  );
}
