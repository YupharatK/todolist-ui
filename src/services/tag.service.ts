// รวมคำสั่งเรียก API สำหรับจัดการแท็กของงาน
import api from './api'
import type { Tag } from '../types'

export const tagService = {
  async getTags(): Promise<Tag[]> {
    const { data } = await api.get<Tag[]>('/tags/')
    return data
  },

  async createTag(name: string): Promise<Tag> {
    const { data } = await api.post<Tag>('/tags/', { name })
    return data
  },

  async updateTag(id: number, name: string): Promise<Tag> {
    const { data } = await api.put<Tag>(`/tags/${id}/`, { name })
    return data
  },

  async deleteTag(id: number): Promise<void> {
    await api.delete(`/tags/${id}/`)
  },
}
