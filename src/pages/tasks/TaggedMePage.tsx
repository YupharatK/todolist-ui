// หน้างานที่ถูกแท็กถึงฉัน: ติดตามงานที่มีการมอบหมายหรือกล่าวถึงผู้ใช้
import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { AtSign, Search, X, RefreshCw } from 'lucide-react'
import Header from '../../components/layout/Header'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { taskService } from '../../services/task.service'
import type { Task, TaskStatus } from '../../types'
import { TASK_PRIORITY_COLORS, TASK_PRIORITY_LABELS } from '../../utils/constants'
import { getDueDateLabel } from '../../utils/date'

/* ── Status Config ── */
const STATUS_CYCLE: Record<TaskStatus, TaskStatus> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
}

const STATUS_STYLE: Record<TaskStatus, { bg: string; text: string; dot: string; label: string }> = {
  todo:        { bg: 'bg-amber-50',  text: 'text-amber-600',  dot: 'bg-amber-400',  label: 'รอดำเนินการ' },
  in_progress: { bg: 'bg-blue-50',   text: 'text-blue-600',   dot: 'bg-blue-400',   label: 'กำลังดำเนินการ' },
  done:        { bg: 'bg-green-50',  text: 'text-green-600',  dot: 'bg-green-400',  label: 'เสร็จสิ้น' },
}

const IMG_BASE = (import.meta.env.VITE_API_URL as string || '').replace('/api', '')

/* ── User Avatar ── */
function UserAvatar({ user, size = 'sm' }: { user: { name: string; profileImageUrl: string | null }; size?: 'sm' | 'md' }) {
  const src = user.profileImageUrl
    ? user.profileImageUrl.startsWith('http') ? user.profileImageUrl : `${IMG_BASE}${user.profileImageUrl}`
    : null
  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  const sizeClass = size === 'md' ? 'h-7 w-7' : 'h-6 w-6'
  const textClass = size === 'md' ? 'text-[9px]' : 'text-[8px]'
  return (
    <div
      title={user.name}
      className={`${sizeClass} flex-shrink-0 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] flex items-center justify-center shadow-sm`}
    >
      {src
        ? <img src={src} alt={user.name} className="h-full w-full object-cover" />
        : <span className={`${textClass} font-bold text-white`}>{initials}</span>
      }
    </div>
  )
}

/* ── Tagged Task Row ── */
interface TaggedTaskRowProps {
  task: Task
  onStatusChange: (id: number, status: TaskStatus) => Promise<void>
}

function TaggedTaskRow({ task, onStatusChange }: TaggedTaskRowProps) {
  const [busy, setBusy] = useState(false)
  const [statusChanged, setStatusChanged] = useState(false)
  const due = getDueDateLabel(task.dueDate)
  const s = STATUS_STYLE[task.status]
  const isDone = task.status === 'done'

  const handleStatusClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await onStatusChange(task.id, STATUS_CYCLE[task.status])
      setStatusChanged(true)
    } finally {
      setBusy(false)
    }
  }

  const handleCheck = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await onStatusChange(task.id, isDone ? 'todo' : 'done')
      setStatusChanged(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <tr className="group border-b border-[#f0f4ff] last:border-0 hover:bg-[#faf5ff] transition-colors">

      {/* Checkbox */}
      <td className="pl-5 pr-2 py-3.5 w-10">
        <button
          onClick={handleCheck}
          disabled={busy}
          className={`h-5 w-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${
            isDone
              ? 'bg-[#22c55e] border-[#22c55e]'
              : 'border-[#cbd5e1] hover:border-[#7c3aed]'
          }`}
        >
          {isDone && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </td>

      {/* Task Name */}
      <td className="py-3.5 pr-4">
        <Link to={`/tasks/${task.id}`} className="group/link block">
          <div className="flex items-center gap-2">
            <p className={`text-[13px] font-semibold transition-colors ${
              isDone
                ? 'text-[#94a9c9] line-through'
                : 'text-[#1e3a6e] group-hover/link:text-[#7c3aed]'
            }`}>
              {task.title}
            </p>
            {statusChanged && (
              <span className="flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-600">
                <RefreshCw size={8} />
                อัปเดตแล้ว
              </span>
            )}
          </div>
          {task.description && (
            <p className="mt-0.5 max-w-[280px] truncate text-[11px] text-[#b8c6de]">{task.description}</p>
          )}
        </Link>
      </td>

      {/* Owner */}
      <td className="py-3.5 pr-4 w-40">
        <div className="flex items-center gap-2">
          <UserAvatar user={task.owner} size="md" />
          <div>
            <p className="text-[11px] font-semibold text-[#4a5568]">{task.owner.name}</p>
            <p className="text-[10px] text-[#94a9c9]">เจ้าของงาน</p>
          </div>
        </div>
      </td>

      {/* Status — clickable to cycle */}
      <td className="py-3.5 pr-4 w-36">
        <button
          onClick={handleStatusClick}
          disabled={busy}
          title="คลิกเพื่อเปลี่ยนสถานะ"
          className={`flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all hover:brightness-95 active:scale-95 ${s.bg} ${s.text}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
          {s.label}
        </button>
      </td>

      {/* Category */}
      <td className="py-3.5 pr-4 w-32">
        {task.Category ? (
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
            style={{ backgroundColor: task.Category.color }}
          >
            {task.Category.name}
          </span>
        ) : (
          <span className="text-[12px] text-[#b8c6de]">—</span>
        )}
      </td>

      {/* Due Date */}
      <td className="py-3.5 pr-4 w-32">
        <span className={`text-[12px] font-medium ${due.color}`}>{due.label}</span>
      </td>

      {/* Priority */}
      <td className="py-3.5 pr-5 w-24">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${TASK_PRIORITY_COLORS[task.priority]}`}>
          {TASK_PRIORITY_LABELS[task.priority]}
        </span>
      </td>
    </tr>
  )
}

/* ── Status Filter Options ── */
const STATUS_OPTIONS = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'todo', label: 'รอดำเนินการ' },
  { value: 'in_progress', label: 'กำลังดำเนินการ' },
  { value: 'done', label: 'เสร็จสิ้น' },
]

/* ── Main Page ── */
export default function TaggedMePage() {
  const [allTasks, setAllTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await taskService.getTaggedTasks({
        status: statusFilter as never,
      })
      setAllTasks(result)
    } catch (err: unknown) {
      const e = err as { response?: { status?: number } }
      if (e?.response?.status === 404) {
        setError('ยังไม่รองรับ Tagged Me API บน Server')
      } else {
        setError('ไม่สามารถโหลดรายการได้')
      }
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    const t = setTimeout(loadTasks, 300)
    return () => clearTimeout(t)
  }, [loadTasks])

  /* client-side search */
  const tasks = search
    ? allTasks.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
    : allTasks

  const handleStatusChange = async (id: number, status: TaskStatus) => {
    const updated = await taskService.updateStatus(id, status)
    setAllTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('')
  }

  const hasFilters = !!(search || statusFilter)

  return (
    <div className="flex h-full flex-col">
      <Header
        title="ถูกแท็กฉัน"
        subtitle={`${tasks.length} รายการที่ถูกแท็ก`}
      />

      <div className="flex-1 overflow-y-auto p-6">

        {/* ── Info Banner ── */}
        <div className="mb-4 flex items-center gap-3 rounded-[14px] border border-purple-100 bg-purple-50 px-4 py-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[8px] bg-purple-100">
            <AtSign size={15} className="text-purple-600" />
          </div>
          <div>
            <p className="text-[12.5px] font-bold text-purple-800">งานที่คุณถูก Tag</p>
            <p className="text-[11px] text-purple-600">คุณสามารถเปลี่ยนสถานะงานได้ และเจ้าของจะเห็นการเปลี่ยนแปลงของคุณ</p>
          </div>
        </div>

        {/* ── Filter Bar ── */}
        <div className="mb-4 flex flex-wrap items-center gap-2">

          {/* Search Input */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a9c9]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหางาน..."
              className="h-[36px] w-[200px] rounded-[10px] border border-[#dde5f5] bg-white pl-8 pr-4 text-[13px] text-[#1e3a6e] placeholder:text-[#b8c6de] shadow-[0_2px_8px_rgba(30,58,110,0.06)] focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/20 transition-all"
            />
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`h-[36px] rounded-[10px] px-3.5 text-[12px] font-semibold transition-all ${
                  statusFilter === opt.value
                    ? 'bg-[#7c3aed] text-white shadow-[0_3px_10px_rgba(124,58,237,0.28)]'
                    : 'border border-[#dde5f5] bg-white text-[#6b80a4] shadow-[0_2px_8px_rgba(30,58,110,0.06)] hover:border-[#7c3aed] hover:text-[#7c3aed]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex h-[36px] items-center gap-1.5 rounded-[10px] border border-red-100 px-3 text-[12px] font-semibold text-[#f87171] transition-colors hover:bg-red-50"
            >
              <X size={13} />
              ล้างตัวกรอง
            </button>
          )}
        </div>

        {/* ── Table Card ── */}
        <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_4px_20px_rgba(30,58,110,0.08)]">
          {loading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                <AtSign size={24} className="text-red-400" />
              </div>
              <p className="text-[14px] font-semibold text-[#94a9c9]">{error}</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-purple-50">
                <AtSign size={24} className="text-purple-300" />
              </div>
              <p className="text-[14px] font-semibold text-[#94a9c9]">ไม่มีงานที่ถูก Tag</p>
              <p className="mt-1 text-[12px] text-[#b8c6de]">เมื่อมีคนอื่น Tag คุณในงาน งานนั้นจะปรากฏที่นี่</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-b border-[#f0f4ff] bg-[#fafbff]">
                    <th className="pl-5 pr-2 py-3 w-10" />
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9]">
                      ชื่องาน
                    </th>
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-40">
                      เจ้าของงาน
                    </th>
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-36">
                      สถานะ
                    </th>
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-32">
                      หมวดหมู่
                    </th>
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-32">
                      กำหนดส่ง
                    </th>
                    <th className="py-3 pr-5 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-24">
                      ความสำคัญ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <TaggedTaskRow
                      key={task.id}
                      task={task}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </tbody>
              </table>

              {/* Footer */}
              <div className="border-t border-[#f0f4ff] px-5 py-3 flex items-center justify-between">
                <p className="text-[11px] text-[#94a9c9]">
                  แสดง <span className="font-bold text-[#374869]">{tasks.length}</span> รายการที่ถูกแท็ก
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
