// TypeScript type definitions for Task entity
// Matches backend API contract exactly

export interface Task {
  id: number
  user_id: string
  title: string
  description: string | null
  is_completed: boolean  // Note: backend uses is_completed, not is_complete
  created_at: string  // ISO 8601 datetime string
  updated_at: string  // ISO 8601 datetime string
}

export interface TaskCreateInput {
  title: string
  description?: string
  is_completed?: boolean
}

export interface TaskUpdateInput {
  title?: string
  description?: string
  is_completed?: boolean
}

export interface TaskListResponse {
  tasks: Task[]
}

// Alias for API request body
export type TaskCreateRequest = TaskCreateInput
