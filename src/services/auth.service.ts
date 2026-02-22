// รวมคำสั่งที่เกี่ยวกับการยืนยันตัวตน เช่น login/register/logout
import api from './api'
import type { LoginCredentials, RegisterData, AuthResponse, User } from '../types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login/', credentials)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data
  },

  async register(userData: RegisterData, profileImage?: File): Promise<{ message: string; user: User }> {
    const formData = new FormData()
    formData.append('name', userData.name)
    formData.append('email', userData.email)
    formData.append('password', userData.password)
    if (profileImage) {
      formData.append('profileImage', profileImage)
    }
    const { data } = await api.post<{ message: string; user: User }>('/auth/register/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  logout(): void {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getStoredUser(): User | null {
    try {
      const raw = localStorage.getItem('user')
      return raw ? (JSON.parse(raw) as User) : null
    } catch {
      return null
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token')
  },
}
