// รวมคำสั่งเรียก API สำหรับจัดการหมวดหมู่งาน (CRUD)
import api from './api'
import type { Category, CategoryFormData } from '../types'

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    const { data } = await api.get<Category[]>('/categories/')
    return data
  },

  async createCategory(categoryData: CategoryFormData): Promise<Category> {
    const { data } = await api.post<Category>('/categories/', categoryData)
    return data
  },

  async updateCategory(id: number, categoryData: Partial<CategoryFormData>): Promise<Category> {
    const { data } = await api.put<Category>(`/categories/${id}/`, categoryData)
    return data
  },

  async deleteCategory(id: number): Promise<void> {
    await api.delete(`/categories/${id}/`)
  },
}
