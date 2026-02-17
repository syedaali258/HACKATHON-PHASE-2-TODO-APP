"use client"

// Edit task modal with react-hook-form and Zod validation

import { useState, useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { taskUpdateSchema, type TaskUpdateInput } from "@/lib/utils/validation"
import { taskApi } from "@/lib/api/tasks"
import { Task } from "@/types/task"
import { handleApiError } from "@/lib/api/errors"
import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"

interface EditTaskModalProps {
  task: Task
  onTaskUpdated: (updatedTask: Task) => void
  onClose: () => void
}

export default function EditTaskModal({ task, onTaskUpdated, onClose }: EditTaskModalProps) {
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskUpdateInput>({
    resolver: zodResolver(taskUpdateSchema),
    defaultValues: {
      title: task.title,
      description: task.description || "",
    },
  })

  // Reset form when task changes
  useEffect(() => {
    reset({
      title: task.title,
      description: task.description || "",
    })
  }, [task, reset])

  // Handle Escape key to close modal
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

    // Focus first input in modal
    const firstInput = modalRef.current?.querySelector("input, textarea") as HTMLElement
    firstInput?.focus()

    // Restore focus on unmount
    return () => {
      previousFocusRef.current?.focus()
    }
  }, [])

  const onSubmit = async (data: TaskUpdateInput) => {
    setError("")
    setIsLoading(true)

    try {
      const updatedTask = await taskApi.update(task.id, data)
      onTaskUpdated(updatedTask)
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
      <div ref={modalRef} className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-gray-200 animate-in zoom-in-95 duration-300" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="flex items-center justify-between mb-6">
          <h2 id="modal-title" className="text-2xl font-bold">
            <span className="gradient-text">Edit Task</span>
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-all duration-200 hover:bg-gray-100 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center transform hover:scale-110"
            aria-label="Close modal"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="rounded-xl bg-gradient-to-r from-red-50 to-rose-50 p-4 border border-red-200 animate-in slide-in-from-top duration-300">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          )}

          <Input
            id="title"
            type="text"
            label="Task Title"
            placeholder="Enter task title"
            error={errors.title?.message}
            {...register("title")}
          />

          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
              Description (optional)
            </label>
            <textarea
              id="description"
              rows={3}
              className="block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 sm:text-sm min-h-[48px] transition-all duration-200 bg-white/50 backdrop-blur-sm hover:border-gray-400"
              placeholder="Enter task description"
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button type="submit" fullWidth isLoading={isLoading}>
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save Changes
            </Button>
            <Button type="button" variant="secondary" fullWidth onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
