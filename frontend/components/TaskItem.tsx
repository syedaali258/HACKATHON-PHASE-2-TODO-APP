'use client';

import { useState } from 'react';
import type { Task } from '@/types/task';
import TaskForm from './TaskForm';
import { apiPatch, apiDelete, ApiError } from '@/lib/api';

interface TaskItemProps {
  task: Task;
  onTaskUpdated: () => void;
  onTaskDeleted: () => void;
}

export default function TaskItem({ task, onTaskUpdated, onTaskDeleted }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isTogglingComplete, setIsTogglingComplete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleTaskUpdated = () => {
    setIsEditing(false);
    onTaskUpdated();
  };

  const handleToggleComplete = async () => {
    setIsTogglingComplete(true);
    try {
      await apiPatch<Task>(`/api/tasks/${task.id}/complete`);
      onTaskUpdated();
    } catch (err) {
      if (err instanceof ApiError) {
        alert(`Failed to update task: ${err.message}`);
      } else {
        alert('Failed to update task');
      }
    } finally {
      setIsTogglingComplete(false);
    }
  };

  const handleDeleteClick = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await apiDelete(`/api/tasks/${task.id}`);
      onTaskDeleted();
    } catch (err) {
      if (err instanceof ApiError) {
        alert(`Failed to delete task: ${err.message}`);
      } else {
        alert('Failed to delete task');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Show edit form when editing
  if (isEditing) {
    return (
      <div className="bg-white shadow-sm rounded-lg p-4 border border-blue-300">
        <TaskForm
          editTask={task}
          onTaskCreated={handleTaskUpdated}
          onCancel={handleCancelEdit}
        />
      </div>
    );
  }

  return (
    <div className="bg-white shadow-sm rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Title and completion status */}
          <div className="flex items-center gap-2 mb-2">
            <h3
              className={`text-lg font-medium ${
                task.is_completed ? 'text-gray-500 line-through' : 'text-gray-900'
              }`}
            >
              {task.title}
            </h3>
            {task.is_completed && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                <svg
                  className="mr-1 h-3 w-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Complete
              </span>
            )}
          </div>

          {/* Description */}
          {task.description && (
            <p
              className={`text-sm mb-3 whitespace-pre-wrap ${
                task.is_completed ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Timestamp */}
          <p className="text-xs text-gray-500">
            Created {formatDate(task.created_at)}
          </p>
        </div>

        {/* Action buttons placeholder - will be implemented in later stories */}
        <div className="flex items-center gap-2">
          {/* Toggle complete button - User Story 4 */}
          <button
            type="button"
            onClick={handleToggleComplete}
            disabled={isTogglingComplete}
            className={`p-2 transition-colors ${
              task.is_completed
                ? 'text-green-600 hover:text-green-700'
                : 'text-gray-600 hover:text-green-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={task.is_completed ? 'Mark as incomplete' : 'Mark as complete'}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>

          {/* Edit button - User Story 3 */}
          <button
            type="button"
            onClick={handleEditClick}
            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
            title="Edit task"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </button>

          {/* Delete button - User Story 5 */}
          <button
            type="button"
            onClick={handleDeleteClick}
            disabled={isDeleting}
            className="p-2 text-gray-600 hover:text-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Delete task"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
