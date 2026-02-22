// Hook ทางลัดสำหรับเรียกใช้งานสถานะผู้ใช้จาก auth store
import { useAuthStore } from '../store/authStore'

export const useAuth = () => {
  return useAuthStore()
}
