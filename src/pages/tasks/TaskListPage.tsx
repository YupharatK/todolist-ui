// หน้ารายการงานทั้งหมด: กรองข้อมูล ค้นหา และจัดการงานแบบตาราง
import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, X, CheckSquare, Users } from 'lucide-react'
import Header from '../../components/layout/Header'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { taskService } from '../../services/task.service'
import { categoryService } from '../../services/category.service'
import type { Task, Category, TaskStatus } from '../../types'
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
function UserAvatar({ user }: { user: { name: string; profileImageUrl: string | null } }) {
  const src = user.profileImageUrl
    ? user.profileImageUrl.startsWith('http') ? user.profileImageUrl : `${IMG_BASE}${user.profileImageUrl}`
    : null
  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  return (
    <div
      title={user.name}
      className="h-6 w-6 flex-shrink-0 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#4f8ef7] to-[#2563eb] flex items-center justify-center shadow-sm"
    >
      {src
        ? <img src={src} alt={user.name} className="h-full w-full object-cover" />
        : <span className="text-[8px] font-bold text-white">{initials}</span>
      }
    </div>
  )
}

/* ── Task Row ── */
interface TaskRowProps {
  task: Task
  onStatusChange: (id: number, status: TaskStatus) => Promise<void>
  onDelete: (id: number) => void
  prevStatuses: React.MutableRefObject<Record<number, TaskStatus>>
}

function TaskRow({ task, onStatusChange, onDelete, prevStatuses }: TaskRowProps) {
  const [busy, setBusy] = useState(false)
  const due = getDueDateLabel(task.dueDate)
  const s = STATUS_STYLE[task.status]
  const isDone = task.status === 'done'

  // ตรวจจับว่าสถานะถูกเปลี่ยนโดยคนอื่น
  // (task มี taggedUsers และสถานะปัจจุบันต่างจากที่เราเห็นครั้งแรก)
  const hasCollaborators = task.taggedUsers && task.taggedUsers.length > 0
  const prevStatus = prevStatuses.current[task.id]
  const statusChangedByOther = hasCollaborators && prevStatus !== undefined && prevStatus !== task.status

  const handleStatusClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    const nextStatus = STATUS_CYCLE[task.status]
    try {
      await onStatusChange(task.id, nextStatus)
      // เจ้าของเปลี่ยนเอง → อัปเดต prevStatuses เป็นสถานะใหม่ (ไม่ถือว่า "คนอื่นเปลี่ยน")
      prevStatuses.current[task.id] = nextStatus
    } finally {
      setBusy(false)
    }
  }

  const handleCheck = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    const nextStatus: TaskStatus = isDone ? 'todo' : 'done'
    try {
      await onStatusChange(task.id, nextStatus)
      prevStatuses.current[task.id] = nextStatus
    } finally {
      setBusy(false)
    }
  }

  return (
    <tr className="group border-b border-[#f0f4ff] last:border-0 hover:bg-[#f8faff] transition-colors">

      {/* Checkbox */}
      <td className="pl-5 pr-2 py-3.5 w-10">
        <button
          onClick={handleCheck}
          disabled={busy}
          className={`h-5 w-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${
            isDone
              ? 'bg-[#22c55e] border-[#22c55e]'
              : 'border-[#cbd5e1] hover:border-[#4f8ef7]'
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
                : 'text-[#1e3a6e] group-hover/link:text-[#2563eb]'
            }`}>
              {task.title}
            </p>
            {statusChangedByOther && (
              <span className="flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-600 whitespace-nowrap">
                <Users size={8} />
                สถานะถูกเปลี่ยน
              </span>
            )}
            {hasCollaborators && !statusChangedByOther && (
              <span title={`Tagged: ${task.taggedUsers.map(u => u.name).join(', ')}`}
                className="flex items-center gap-1 rounded-full bg-purple-50 px-1.5 py-0.5 text-[10px] text-purple-400">
                <Users size={8} />
                {task.taggedUsers.length}
              </span>
            )}
          </div>
          {task.description && (
            <p className="mt-0.5 max-w-[280px] truncate text-[11px] text-[#b8c6de]">{task.description}</p>
          )}
        </Link>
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

      {/* Assignees */}
      <td className="py-3.5 pr-4 w-28">
        {task.taggedUsers && task.taggedUsers.length > 0 ? (
          <div className="flex -space-x-1.5">
            {task.taggedUsers.slice(0, 3).map((u) => (
              <UserAvatar key={u.id} user={u} />
            ))}
            {task.taggedUsers.length > 3 && (
              <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#e2e8f5]">
                <span className="text-[8px] font-bold text-[#6b80a4]">+{task.taggedUsers.length - 3}</span>
              </div>
            )}
          </div>
        ) : (
          <span className="text-[12px] text-[#b8c6de]">—</span>
        )}
      </td>

      {/* Priority */}
      <td className="py-3.5 pr-4 w-24">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${TASK_PRIORITY_COLORS[task.priority]}`}>
          {TASK_PRIORITY_LABELS[task.priority]}
        </span>
      </td>

      {/* Row Actions */}
      <td className="py-3.5 pr-5 w-20">
        <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
          <Link
            to={`/tasks/${task.id}/edit`}
            className="text-[11px] font-semibold text-[#4f8ef7] hover:text-[#2563eb] transition-colors"
          >
            แก้ไข
          </Link>
          <span className="text-[#dde5f5]">·</span>
          <button
            onClick={() => onDelete(task.id)}
            className="text-[11px] font-semibold text-[#f87171] hover:text-red-600 transition-colors"
          >
            ลบ
          </button>
        </div>
      </td>
    </tr>
  )
}

/* ── Main Page ── */
const STATUS_OPTIONS = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'todo', label: 'รอดำเนินการ' },
  { value: 'in_progress', label: 'กำลังดำเนินการ' },
  { value: 'done', label: 'เสร็จสิ้น' },
]

export default function TaskListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [allTasks, setAllTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '')
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('categoryId') || '')
  // ติดตามสถานะก่อนโหลดล่าสุด เพื่อตรวจจับว่ามีคนอื่นเปลี่ยน
  const prevStatuses = useRef<Record<number, TaskStatus>>({})
  const isFirstLoad = useRef(true)

  /* load categories once */
  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(() => {})
  }, [])

  /* load tasks whenever server-side filters change */
  const loadTasks = useCallback(async () => {
    setLoading(true)
    try {
      const result = await taskService.getTasks({
        status: statusFilter as never,
        categoryId: categoryFilter ? Number(categoryFilter) : '',
        ordering: '-created_at',
      })
      // บันทึกสถานะก่อนหน้าในรอบแรก, รอบถัดไปเปรียบเทียบเพื่อตรวจว่าเปลี่ยนหรือไม่
      if (isFirstLoad.current) {
        const initial: Record<number, TaskStatus> = {}
        result.forEach((t) => { initial[t.id] = t.status })
        prevStatuses.current = initial
        isFirstLoad.current = false
      } else {
        // เก็บสถานะของ task ที่ยังไม่มีใน prevStatuses
        result.forEach((t) => {
          if (!(t.id in prevStatuses.current)) {
            prevStatuses.current[t.id] = t.status
          }
        })
      }
      setAllTasks(result)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, categoryFilter])

  useEffect(() => {
    const t = setTimeout(loadTasks, 300)
    return () => clearTimeout(t)
  }, [loadTasks])

  const tasks = allTasks

  /* handlers */
  const handleStatusChange = async (id: number, status: TaskStatus) => {
    const updated = await taskService.updateStatus(id, status)
    setAllTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
  }

  const handleDelete = async (id: number) => {
    if (!confirm('ต้องการลบงานนี้ใช่หรือไม่?')) return
    try {
      await taskService.deleteTask(id)
      setAllTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const clearFilters = () => {
    setStatusFilter('')
    setCategoryFilter('')
    setSearchParams({})
  }

  const hasFilters = !!(statusFilter || categoryFilter)

  return (
    <div className="flex h-full flex-col">
      <Header title="รายการงาน" subtitle={`${tasks.length} รายการ`} />

      <div className="flex-1 overflow-y-auto p-6">

        {/* ── Filter Bar ── */}
        <div className="mb-4 flex flex-wrap items-center gap-2">

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`h-[36px] rounded-[10px] px-3.5 text-[12px] font-semibold transition-all ${
                  statusFilter === opt.value
                    ? 'bg-[#2563eb] text-white shadow-[0_3px_10px_rgba(37,99,235,0.28)]'
                    : 'border border-[#dde5f5] bg-white text-[#6b80a4] shadow-[0_2px_8px_rgba(30,58,110,0.06)] hover:border-[#4f8ef7] hover:text-[#2563eb]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Category Pills */}
          {categories.length > 0 && (
            <div className="flex items-center gap-1.5">
              {categories.slice(0, 5).map((cat) => {
                const active = categoryFilter === String(cat.id)
                return (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryFilter(active ? '' : String(cat.id))}
                    className={`h-[36px] flex items-center gap-1.5 rounded-[10px] px-3 text-[12px] font-semibold transition-all ${
                      active
                        ? 'text-white shadow-[0_3px_10px_rgba(30,58,110,0.2)]'
                        : 'border border-[#dde5f5] bg-white text-[#6b80a4] shadow-[0_2px_8px_rgba(30,58,110,0.06)] hover:text-[#1e3a6e]'
                    }`}
                    style={active ? { backgroundColor: cat.color } : {}}
                  >
                    <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: cat.color }} />
                    {cat.name}
                  </button>
                )
              })}
            </div>
          )}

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
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#f0f4ff]">
                <CheckSquare size={24} className="text-[#94a9c9]" />
              </div>
              <p className="text-[14px] font-semibold text-[#94a9c9]">ไม่พบงาน</p>
              <p className="mt-1 text-[12px] text-[#b8c6de]">ยังไม่มีงานในระบบ หรือไม่ตรงกับตัวกรองที่เลือก</p>
              <Link
                to="/tasks/new"
                className="mt-5 flex items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] px-4 py-2 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(79,142,247,0.35)]"
              >
                <Plus size={14} />
                เพิ่มงานแรก
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-[#f0f4ff] bg-[#fafbff]">
                    <th className="pl-5 pr-2 py-3 w-10" />
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9]">
                      ชื่องาน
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
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-28">
                      ผู้รับผิดชอบ
                    </th>
                    <th className="py-3 pr-4 text-left text-[10.5px] font-extrabold uppercase tracking-widest text-[#94a9c9] w-24">
                      ความสำคัญ
                    </th>
                    <th className="w-20" />
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDelete}
                      prevStatuses={prevStatuses}
                    />
                  ))}
                </tbody>
              </table>

              {/* Footer */}
              <div className="border-t border-[#f0f4ff] px-5 py-3 flex items-center justify-between">
                <p className="text-[11px] text-[#94a9c9]">
                  แสดง <span className="font-bold text-[#374869]">{tasks.length}</span> รายการ
                </p>
                <Link
                  to="/tasks/new"
                  className="flex items-center gap-1 text-[12px] font-bold text-[#4f8ef7] hover:text-[#2563eb] transition-colors"
                >
                  <Plus size={12} />
                  เพิ่มงานใหม่
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
