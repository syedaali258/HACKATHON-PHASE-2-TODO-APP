// TypeScript type definitions for API responses and errors

export interface ApiResponse<T> {
  data: T
  status: number
}

export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>  // Validation errors
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface LoadingState {
  isLoading: boolean
  message?: string
}

export interface ErrorState {
  hasError: boolean
  message: string
  code?: string
}

export interface FormState<T> {
  values: T
  errors: Partial<Record<keyof T, string>>
  isSubmitting: boolean
  isDirty: boolean
}

export type TaskFilter = "all" | "active" | "completed"

export type TaskSort = "created_asc" | "created_desc" | "title_asc" | "title_desc"
