// จัดการสถานะการล็อกอิน/ผู้ใช้ด้วย Zustand และผูกกับ localStorage
import { create } from 'zustand'
import type { User } from '../types'
import { authService } from '../services/auth.service'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  initAuth: () => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: authService.getStoredUser(),
  isAuthenticated: authService.isAuthenticated(),

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  // อ่าน user จาก localStorage (ไม่มี /me endpoint)
  initAuth: () => {
    const user = authService.getStoredUser()
    set({ user, isAuthenticated: !!user })
  },

  logout: () => {
    authService.logout()
    set({ user: null, isAuthenticated: false })
  },
}))
