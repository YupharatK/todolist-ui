// รวมคำสั่งเรียก API สำหรับงาน เช่น โหลดรายการ สร้าง แก้ไข ลบ และเปลี่ยนสถานะ
import api from './api'
import type { Task, TaskFormData, TaskFilters } from '../types'

export const taskService = {
  
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    const params: Record<string, string> = {}
    if (filters?.status) params.status = filters.status
    if (filters?.priority) params.priority = filters.priority
    if (filters?.categoryId) params.categoryId = String(filters.categoryId)
    const { data } = await api.get<Task[]>('/tasks/', { params })
    return data
  },

  async getTask(id: number): Promise<Task> {
    const { data } = await api.get<Task>(`/tasks/${id}/`)
    return data
  },

  async createTask(taskData: TaskFormData): Promise<Task> {
    const { data } = await api.post<Task>('/tasks/', taskData)
    return data
  },

  async updateTask(id: number, taskData: Partial<TaskFormData>): Promise<Task> {
    const { data } = await api.put<Task>(`/tasks/${id}/`, taskData)
    return data
  },

  async deleteTask(id: number): Promise<void> {
    await api.delete(`/tasks/${id}/`)
  },

  async updateStatus(id: number, status: string): Promise<Task> {
    const { data } = await api.put<Task>(`/tasks/${id}/`, { status })
    return data
  },

  async getTaggedTasks(filters?: TaskFilters): Promise<Task[]> {
    const params: Record<string, string> = {}
    if (filters?.status) params.status = filters.status
    const { data } = await api.get<Task[]>('/tasks/tagged-me/', { params })
    return data
  },
}
