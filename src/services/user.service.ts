// รวมคำสั่งเรียก API สำหรับดึงรายชื่อผู้ใช้ในระบบ
import api from './api'
import type { User } from '../types'

export const userService = {
  async getUsers(): Promise<User[]> {
    const { data } = await api.get<User[]>('/users/')
    return data
  },
}
