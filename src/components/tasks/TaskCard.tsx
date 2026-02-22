// การ์ดแสดงงานแบบย่อ ใช้ในรายการงานพร้อมเมนูจัดการสถานะ/ลบ
import { Link } from 'react-router-dom'
import { Calendar, User2, MoreVertical, Pencil, Trash2, CheckCircle2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { isPast, isToday, parseISO } from 'date-fns'
import type { Task } from '../../types'
import {
  TASK_STATUS_COLORS, TASK_STATUS_LABELS,
  TASK_PRIORITY_COLORS, TASK_PRIORITY_LABELS, TASK_PRIORITY_DOT,
} from '../../utils/constants'
import { getDueDateLabel } from '../../utils/date'

interface TaskCardProps {
  task: Task
  onDelete: (id: number) => void
  onStatusChange: (id: number, status: string) => void
}

export default function TaskCard({ task, onDelete, onStatusChange }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const due = getDueDateLabel(task.dueDate)

  // Compute overdue locally from dueDate
  const isOverdue = !!(
    task.dueDate &&
    task.status !== 'done' &&
    (() => {
      try {
        const d = parseISO(task.dueDate!)
        return isPast(d) && !isToday(d)
      } catch {
        return false
      }
    })()
  )

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleComplete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (task.status !== 'done') {
      onStatusChange(task.id, 'done')
    }
  }

  return (
    <div className="card p-4 hover:shadow-md transition-all duration-200 group">
      <div className="flex items-start gap-3">
        {/* Complete Button */}
        <button
          onClick={handleComplete}
          className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
            task.status === 'done'
              ? 'border-green-500 bg-green-500 text-white'
              : 'border-gray-300 hover:border-green-500 text-transparent hover:text-green-500'
          }`}
        >
          <CheckCircle2 size={12} />
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/tasks/${task.id}`}
              className={`text-sm font-medium leading-snug hover:text-primary-600 transition-colors ${
                task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'
              }`}
            >
              {task.title}
            </Link>
            {/* Menu */}
            <div className="relative flex-shrink-0" ref={menuRef}>
              <button
                onClick={(e) => { e.preventDefault(); setMenuOpen(!menuOpen) }}
                className="p-1 rounded text-gray-300 hover:text-gray-600 hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-all"
              >
                <MoreVertical size={14} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-7 bg-white rounded-lg shadow-lg border border-gray-100 py-1 w-36 z-10">
                  <Link
                    to={`/tasks/${task.id}/edit`}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Pencil size={14} /> แก้ไข
                  </Link>
                  <button
                    onClick={(e) => { e.preventDefault(); setMenuOpen(false); onDelete(task.id) }}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                  >
                    <Trash2 size={14} /> ลบ
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
          )}

          {/* Meta */}
          <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
            {/* Priority dot */}
            <span className={`w-1.5 h-1.5 rounded-full ${TASK_PRIORITY_DOT[task.priority]}`} />
            <span className={`badge text-xs ${TASK_PRIORITY_COLORS[task.priority]}`}>
              {TASK_PRIORITY_LABELS[task.priority]}
            </span>
            <span className={`badge text-xs ${TASK_STATUS_COLORS[task.status]}`}>
              {TASK_STATUS_LABELS[task.status]}
            </span>
            {task.Category && (
              <span
                className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
                style={{ backgroundColor: task.Category.color }}
              >
                {task.Category.name}
              </span>
            )}
            {isOverdue && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                เกินกำหนด
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className={`flex items-center gap-1 text-xs ${due.color}`}>
              <Calendar size={12} />
              {due.label}
            </div>
            {task.taggedUsers.length > 0 && (
              <div className="flex items-center gap-1">
                {task.taggedUsers.slice(0, 3).map((u) => (
                  <div
                    key={u.id}
                    className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center"
                    title={u.name}
                  >
                    <User2 size={12} className="text-primary-600" />
                  </div>
                ))}
                {task.taggedUsers.length > 3 && (
                  <span className="text-xs text-gray-400">+{task.taggedUsers.length - 3}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
