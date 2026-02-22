// ยูทิลิตี้จัดรูปแบบวันที่และสร้างข้อความกำหนดส่งสำหรับแสดงผล
import { format, formatDistanceToNow, isPast, isToday, isTomorrow, parseISO } from 'date-fns'
import { th } from 'date-fns/locale'

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-'
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy', { locale: th })
  } catch {
    return '-'
  }
}

export function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return '-'
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy HH:mm', { locale: th })
  } catch {
    return '-'
  }
}

export function formatRelative(dateStr: string | null): string {
  if (!dateStr) return '-'
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true, locale: th })
  } catch {
    return '-'
  }
}

export function getDueDateLabel(dateStr: string | null): { label: string; color: string } {
  if (!dateStr) return { label: 'ไม่มีกำหนด', color: 'text-gray-400' }
  try {
    const date = parseISO(dateStr)
    if (isPast(date) && !isToday(date)) {
      return { label: `เกินกำหนด ${formatDate(dateStr)}`, color: 'text-red-600' }
    }
    if (isToday(date)) {
      return { label: 'วันนี้', color: 'text-orange-600' }
    }
    if (isTomorrow(date)) {
      return { label: 'พรุ่งนี้', color: 'text-yellow-600' }
    }
    return { label: formatDate(dateStr), color: 'text-gray-600' }
  } catch {
    return { label: '-', color: 'text-gray-400' }
  }
}

export function toInputDate(dateStr: string | null): string {
  if (!dateStr) return ''
  try {
    return format(parseISO(dateStr), 'yyyy-MM-dd')
  } catch {
    return ''
  }
}
