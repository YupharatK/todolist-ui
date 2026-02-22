// รวม type/interface กลางที่ใช้ร่วมกันทั้งระบบฝั่ง frontend
// ============== Auth Types ==============
export interface User {
  id: number
  name: string
  email: string
  profileImageUrl: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  message: string
  token: string
  user: User
}

// ============== Category Types ==============
export interface Category {
  id: number
  name: string
  color: string
  userId?: number
  createdAt?: string
  updatedAt?: string
  task_count?: number
}

export interface CategoryFormData {
  name: string
  color: string
}

// ============== Tag Types ==============
export interface Tag {
  id: number
  name: string
  color?: string
}

// ============== Task Types ==============
// Real API status values
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface TaggedUser {
  id: number
  name: string
  email: string
  profileImageUrl: string | null
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null        // camelCase from API
  userId: number
  categoryId: number | null
  createdAt: string
  updatedAt: string
  Category: Category | null     // Capital C from API
  tags: Tag[]
  taggedUsers: TaggedUser[]     // instead of assignees
  owner: User
}

export interface TaskFormData {
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string | null
  categoryId?: number | null
  tagIds?: number[]
  taggedUserIds?: number[]
}

// ============== Filter Types ==============
export interface TaskFilters {
  search?: string
  status?: TaskStatus | ''
  priority?: TaskPriority | ''
  categoryId?: number | ''
  ordering?: string
}

// ============== Dashboard Stats (computed locally) ==============
export interface DashboardStats {
  total: number
  todo: number
  in_progress: number
  done: number
  overdue: number
  completionRate: number
}

export interface ApiError {
  message?: string
  [key: string]: string | string[] | undefined
}
