"use client"

// Delete confirmation dialog component

import { useState, useEffect, useRef } from "react"
import { taskApi } from "@/lib/api/tasks"
import { Task } from "@/types/task"
import { handleApiError } from "@/lib/api/errors"
import Button from "@/components/ui/Button"

interface DeleteConfirmDialogProps {
  task: Task
  onTaskDeleted: (taskId: number) => void
  onClose: () => void
}

export default function DeleteConfirmDialog({ task, onTaskDeleted, onClose }: DeleteConfirmDialogProps) {
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  // Handle Escape key to close dialog
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }

    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [onClose])

  // Focus management: trap focus and restore on close
  useEffect(() => {
    // Store previously focused element
    previousFocusRef.current = document.activeElement as HTMLElement

    // Focus first button in dialog
    const firstButton = dialogRef.current?.querySelector("button") as HTMLElement
    firstButton?.focus()

    // Restore focus on unmount
    return () => {
      previousFocusRef.current?.focus()
    }
  }, [])

  const handleDelete = async () => {
    setError("")
    setIsLoading(true)

    try {
      await taskApi.delete(task.id)
      onTaskDeleted(task.id)
      onClose()
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div ref={dialogRef} className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-gray-200 animate-in zoom-in-95 duration-300" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-description">
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-red-100 to-rose-100 shadow-lg">
            <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>

        <h2 id="dialog-title" className="text-2xl font-bold text-gray-900 text-center mb-3">Delete Task</h2>
        <p id="dialog-description" className="text-base text-gray-600 text-center mb-6">
          Are you sure you want to delete "<strong className="text-gray-900">{task.title}</strong>"? This action cannot be undone.
        </p>

        {error && (
          <div className="rounded-xl bg-gradient-to-r from-red-50 to-rose-50 p-4 mb-6 border border-red-200 animate-in slide-in-from-top duration-300">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        )}

        <div className="flex space-x-3">
          <Button type="button" variant="secondary" fullWidth onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="button" variant="danger" fullWidth onClick={handleDelete} isLoading={isLoading}>
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </Button>
        </div>
      </div>
    </div>
  )
}
