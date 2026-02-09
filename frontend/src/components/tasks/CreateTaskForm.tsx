"use client"

// Task creation form with react-hook-form and Zod validation

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { taskCreateSchema, type TaskCreateInput } from "@/lib/utils/validation"
import { taskApi } from "@/lib/api/tasks"
import { Task } from "@/types/task"
import { handleApiError } from "@/lib/api/errors"
import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"

interface CreateTaskFormProps {
  onTaskCreated: (task: Task) => void
}

export default function CreateTaskForm({ onTaskCreated }: CreateTaskFormProps) {
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string>("")

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskCreateInput>({
    resolver: zodResolver(taskCreateSchema),
    defaultValues: {
      title: "",
      description: "",
      is_completed: false,
    },
  })

  const onSubmit = async (data: TaskCreateInput) => {
    setError("")
    setSuccessMessage("")
    setIsLoading(true)

    try {
      const newTask = await taskApi.create(data)

      // Call parent callback to update task list
      onTaskCreated(newTask)

      // Show success message
      setSuccessMessage("Task created successfully!")

      // Reset form
      reset()

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      const errorMessage = handleApiError(err)
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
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

      {successMessage && (
        <div className="rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 p-4 border border-green-200 animate-in slide-in-from-top duration-300">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm font-medium text-green-800">{successMessage}</p>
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

      <Button type="submit" fullWidth isLoading={isLoading}>
        <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Create Task
      </Button>
    </form>
  )
}
