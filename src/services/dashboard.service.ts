// ฟังก์ชันคำนวณสถิติแดชบอร์ดจากรายการงานที่โหลดมา
import type { Task, DashboardStats } from '../types'
import { isPast, parseISO, isToday } from 'date-fns'

// คำนวณ stats จาก task array (ไม่มี endpoint จาก API)
export function computeDashboardStats(tasks: Task[]): DashboardStats {
  const total = tasks.length
  const todo = tasks.filter((t) => t.status === 'todo').length
  const in_progress = tasks.filter((t) => t.status === 'in_progress').length
  const done = tasks.filter((t) => t.status === 'done').length
  const overdue = tasks.filter((t) => {
    if (!t.dueDate || t.status === 'done') return false
    try {
      const d = parseISO(t.dueDate)
      return isPast(d) && !isToday(d)
    } catch {
      return false
    }
  }).length
  const completionRate = total > 0 ? (done / total) * 100 : 0

  return { total, todo, in_progress, done, overdue, completionRate }
}
