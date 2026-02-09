"use client"

// Dashboard page - displays user's tasks with full CRUD operations

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { taskApi } from "@/lib/api/tasks"
import { Task } from "@/types/task"
import { handleApiError } from "@/lib/api/errors"
import { signOut } from "@/lib/auth/better-auth"
import TaskList from "@/components/tasks/TaskList"
import CreateTaskForm from "@/components/tasks/CreateTaskForm"
import EditTaskModal from "@/components/tasks/EditTaskModal"
import DeleteConfirmDialog from "@/components/tasks/DeleteConfirmDialog"
import LoadingSpinner from "@/components/ui/LoadingSpinner"
import Button from "@/components/ui/Button"
import FilterBar from "@/components/tasks/FilterBar"
import EmptyState from "@/components/tasks/EmptyState"
import { useTaskFilter } from "@/hooks/useTaskFilter"

export default function DashboardPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Use task filter hook for filtering functionality
  const { filter, setFilter, filteredTasks, counts } = useTaskFilter(tasks)

  const fetchTasks = async () => {
    setIsLoading(true)
    setError("")

    try {
      const data = await taskApi.getAll()
      setTasks(data)
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Optimistic UI update: add new task to list immediately
  const handleTaskCreated = (newTask: Task) => {
    setTasks((prevTasks) => [newTask, ...prevTasks])
    setShowCreateForm(false)
  }

  // Optimistic UI update: update task in list immediately
  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    )
    setEditingTask(null)
  }

  // Optimistic UI update: remove task from list immediately
  const handleTaskDeleted = (taskId: number) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId))
    setDeletingTask(null)
  }

  // Optimistic UI update: toggle completion status immediately
  const handleToggleComplete = async (task: Task) => {
    // Optimistic update
    setTasks((prevTasks) =>
      prevTasks.map((t) =>
        t.id === task.id ? { ...t, is_completed: !t.is_completed } : t
      )
    )

    try {
      await taskApi.update(task.id, { is_completed: !task.is_completed })
    } catch (err) {
      // Revert on error
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === task.id ? { ...t, is_completed: task.is_completed } : t
        )
      )
      const errorMessage = handleApiError(err)
      alert(`Failed to update task: ${errorMessage}`)
    }
  }

  // Handle user logout
  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await signOut()
      router.push("/signin")
    } catch (err) {
      const errorMessage = handleApiError(err)
      alert(`Failed to logout: ${errorMessage}`)
      setIsLoggingOut(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" message="Loading your tasks..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-6 text-center border border-red-100">
          <div className="text-red-600 mb-4">
            <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Error Loading Tasks</h3>
          <p className="text-sm text-gray-600 mb-6">{error}</p>
          <Button onClick={fetchTasks}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
        <div className="py-4 sm:py-6">
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-100">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
                <span className="gradient-text">My Tasks</span>
              </h1>
              <p className="mt-2 text-sm sm:text-base text-gray-600 font-medium">
                Manage your personal task list
              </p>
            </div>
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <Button onClick={() => setShowCreateForm(!showCreateForm)} fullWidth className="sm:w-auto">
                {showCreateForm ? (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create Task
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                onClick={handleLogout}
                isLoading={isLoggingOut}
                disabled={isLoggingOut}
                fullWidth
                className="sm:w-auto"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </Button>
            </div>
          </div>

          {showCreateForm && (
            <div className="mb-6 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-100 animate-in slide-in-from-top duration-300">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </span>
                Create New Task
              </h2>
              <CreateTaskForm onTaskCreated={handleTaskCreated} />
            </div>
          )}

          {/* Filter Bar */}
          <div className="mb-6">
            <FilterBar
              currentFilter={filter}
              onFilterChange={setFilter}
              counts={counts}
            />
          </div>

          {/* Task List or Empty State */}
          {filteredTasks.length === 0 ? (
            <EmptyState
              filter={filter}
              onAction={() => setShowCreateForm(true)}
              actionLabel="Create Task"
            />
          ) : (
            <TaskList
              tasks={filteredTasks}
              onEdit={setEditingTask}
              onDelete={setDeletingTask}
              onToggleComplete={handleToggleComplete}
            />
          )}
        </div>
      </div>

      {/* Edit Task Modal */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onTaskUpdated={handleTaskUpdated}
          onClose={() => setEditingTask(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deletingTask && (
        <DeleteConfirmDialog
          task={deletingTask}
          onTaskDeleted={handleTaskDeleted}
          onClose={() => setDeletingTask(null)}
        />
      )}
    </div>
  )
}
