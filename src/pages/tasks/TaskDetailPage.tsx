// หน้ารายละเอียดงาน: แสดงข้อมูลเต็มของงานและคำสั่งแก้ไข/ลบ
import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Calendar, Clock, Folder, Hash,
  Pencil, Tag, Trash2, Users,
} from 'lucide-react'
import { isPast, isToday, parseISO } from 'date-fns'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { taskService } from '../../services/task.service'
import type { Task, TaggedUser, TaskStatus } from '../../types'
import { TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS, TASK_PRIORITY_DOT } from '../../utils/constants'
import { formatDate, formatRelative } from '../../utils/date'

const IMG_BASE = (import.meta.env.VITE_API_URL as string || '').replace('/api', '')

/* ── Status Config ── */
const STATUS_STYLE: Record<TaskStatus, { bg: string; text: string; dot: string; label: string; ring: string }> = {
  todo:        { bg: 'bg-amber-50',  text: 'text-amber-700',  dot: 'bg-amber-400',  label: 'รอดำเนินการ',    ring: 'ring-amber-300' },
  in_progress: { bg: 'bg-blue-50',   text: 'text-blue-700',   dot: 'bg-blue-500',   label: 'กำลังดำเนินการ', ring: 'ring-blue-300' },
  done:        { bg: 'bg-green-50',  text: 'text-green-700',  dot: 'bg-green-500',  label: 'เสร็จสิ้น',      ring: 'ring-green-300' },
}

/* ── User Avatar ── */
function UserAvatar({ user }: { user: TaggedUser }) {
  const src = user.profileImageUrl
    ? user.profileImageUrl.startsWith('http') ? user.profileImageUrl : `${IMG_BASE}${user.profileImageUrl}`
    : null
  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  return (
    <div title={user.name} className="h-7 w-7 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#2563eb] flex items-center justify-center border-2 border-white shadow-sm">
      {src
        ? <img src={src} alt={user.name} className="h-full w-full object-cover" />
        : <span className="text-[9px] font-bold text-white">{initials}</span>
      }
    </div>
  )
}

/* ── Prop Row (right panel) ── */
function PropRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[44px] items-start gap-3 border-b border-[#f0f4ff] py-2.5 last:border-0">
      <div className="flex w-[110px] flex-shrink-0 items-center gap-2 pt-0.5">
        <span className="text-[#b8c6de]">{icon}</span>
        <span className="text-[11px] font-bold uppercase tracking-wide text-[#94a9c9]">{label}</span>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}

/* ── Status Cycle Button ── */
const STATUS_CYCLE: Record<TaskStatus, TaskStatus> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
}

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusBusy, setStatusBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    taskService.getTask(Number(id))
      .then(setTask)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!task || !confirm('ต้องการลบงานนี้ใช่หรือไม่?')) return
    setDeleting(true)
    try { await taskService.deleteTask(task.id); navigate('/tasks') }
    catch (err) { console.error(err); setDeleting(false) }
  }

  const handleStatusChange = async (status: TaskStatus) => {
    if (!task || statusBusy) return
    setStatusBusy(true)
    try { const updated = await taskService.updateStatus(task.id, status); setTask(updated) }
    catch (err) { console.error(err) }
    finally { setStatusBusy(false) }
  }

  if (loading) return <div className="flex h-full items-center justify-center"><LoadingSpinner size="lg" /></div>

  if (!task) return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <p className="text-[13px] text-[#94a9c9]">ไม่พบงานที่ต้องการ</p>
      <Link to="/tasks" className="text-[12px] font-semibold text-[#4f8ef7] hover:underline">กลับรายการ</Link>
    </div>
  )

  const s = STATUS_STYLE[task.status]
  const isDone = task.status === 'done'
  const isOverdue = !!(
    task.dueDate && task.status !== 'done' &&
    (() => { try { const d = parseISO(task.dueDate!); return isPast(d) && !isToday(d) } catch { return false } })()
  )

  return (
    <div className="flex h-full flex-col bg-[#f4f7fe]">

      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3 border-b border-[#e8edf5] bg-white px-6 py-3.5">
        <Link
          to="/tasks"
          className="flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12px] font-semibold text-[#6b80a4] transition-colors hover:bg-[#f0f4ff] hover:text-[#2563eb]"
        >
          <ArrowLeft size={14} />
          กลับ
        </Link>
        <div className="flex-1" />
        <span className="text-[11px] text-[#b8c6de]">สร้างเมื่อ {formatRelative(task.createdAt)}</span>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="mx-auto max-w-[960px]">
          <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_6px_32px_rgba(30,58,110,0.10)]">

            {/* ── Title ── */}
            <div className="border-b border-[#f0f4ff] px-8 pt-7 pb-5">
              <h1 className={`text-[22px] font-extrabold leading-snug ${isDone ? 'text-[#94a9c9] line-through' : 'text-[#1e3a6e]'}`}>
                {task.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {/* Status badge — click to cycle */}
                <button
                  onClick={() => handleStatusChange(STATUS_CYCLE[task.status])}
                  disabled={statusBusy}
                  title="คลิกเพื่อเปลี่ยนสถานะ"
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all hover:brightness-95 active:scale-95 disabled:opacity-60 ${s.bg} ${s.text}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                  {s.label}
                </button>
                {/* Priority badge */}
                <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${TASK_PRIORITY_COLORS[task.priority]}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${TASK_PRIORITY_DOT[task.priority]}`} />
                  {TASK_PRIORITY_LABELS[task.priority]}
                </span>
                {isOverdue && (
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
                    เกินกำหนด
                  </span>
                )}
              </div>
            </div>

            {/* ── Two-column body ── */}
            <div className="flex min-h-[340px] divide-x divide-[#f0f4ff]">

              {/* LEFT: Description + Tags */}
              <div className="flex flex-1 flex-col gap-6 px-8 py-6">

                {/* Description */}
                <div>
                  <p className="mb-2 text-[10.5px] font-bold uppercase tracking-widest text-[#94a9c9]">รายละเอียด</p>
                  {task.description ? (
                    <p className="rounded-[12px] border border-[#eef1f8] bg-[#fafbff] p-4 text-[13px] leading-relaxed text-[#374869] whitespace-pre-wrap">
                      {task.description}
                    </p>
                  ) : (
                    <p className="text-[13px] text-[#c7d4e8] italic">ไม่มีรายละเอียด</p>
                  )}
                </div>

                {/* Tags */}
                {task.tags && task.tags.length > 0 && (
                  <div>
                    <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-widest text-[#94a9c9]">แท็ก</p>
                    <div className="flex flex-wrap gap-1.5">
                      {task.tags.map((tag) => (
                        <span key={tag.id} className="flex items-center gap-1 rounded-full bg-[#eef2ff] px-2.5 py-1 text-[11px] font-semibold text-[#2563eb] border border-[#dde5f5]">
                          <Hash size={9} strokeWidth={2.5} />
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Properties Panel */}
              <div className="w-[272px] flex-shrink-0 px-6 py-6">
                <p className="mb-3 text-[10.5px] font-bold uppercase tracking-widest text-[#94a9c9]">คุณสมบัติ</p>

                {/* Status — interactive */}
                <PropRow icon={<span className={`inline-block h-2 w-2 rounded-full ${s.dot}`} />} label="สถานะ">
                  <div className="flex flex-wrap gap-1.5">
                    {(['todo', 'in_progress', 'done'] as const).map((key) => {
                      const style = STATUS_STYLE[key]
                      const active = task.status === key
                      return (
                        <button
                          key={key}
                          onClick={() => handleStatusChange(key)}
                          disabled={statusBusy || active}
                          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${style.bg} ${style.text} ${active ? `ring-2 ${style.ring} ring-offset-1` : 'opacity-40 hover:opacity-100'} disabled:cursor-default`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                          {style.label}
                        </button>
                      )
                    })}
                  </div>
                </PropRow>

                {/* Priority */}
                <PropRow icon={<span className={`inline-block h-2 w-2 rounded-full ${TASK_PRIORITY_DOT[task.priority]}`} />} label="ความสำคัญ">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${TASK_PRIORITY_COLORS[task.priority]}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${TASK_PRIORITY_DOT[task.priority]}`} />
                    {TASK_PRIORITY_LABELS[task.priority]}
                  </span>
                </PropRow>

                {/* Category */}
                <PropRow icon={<Folder size={13} />} label="หมวดหมู่">
                  {task.Category ? (
                    <span className="flex items-center gap-1.5 rounded-full border border-[#e8edf5] bg-[#fafbff] px-3 py-1 text-[11px] font-semibold text-[#4a5568]">
                      <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: task.Category.color }} />
                      {task.Category.name}
                    </span>
                  ) : (
                    <span className="text-[12px] text-[#c7d4e8]">ไม่ระบุ</span>
                  )}
                </PropRow>

                {/* Due Date */}
                <PropRow icon={<Calendar size={13} />} label="กำหนดส่ง">
                  <span className={`text-[12px] font-semibold ${isOverdue ? 'text-red-500' : 'text-[#4a5568]'}`}>
                    {task.dueDate ? formatDate(task.dueDate) : <span className="text-[#c7d4e8]">ไม่ระบุ</span>}
                  </span>
                </PropRow>

                {/* Last Updated */}
                <PropRow icon={<Clock size={13} />} label="อัปเดตล่าสุด">
                  <span className="text-[12px] text-[#94a9c9]">{formatRelative(task.updatedAt)}</span>
                </PropRow>

                {/* Assignees */}
                {task.taggedUsers && task.taggedUsers.length > 0 && (
                  <PropRow icon={<Users size={13} />} label="ผู้รับผิดชอบ">
                    <div className="flex flex-col gap-1.5">
                      {task.taggedUsers.map((u) => (
                        <div key={u.id} className="flex items-center gap-2">
                          <UserAvatar user={u} />
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-[#1e3a6e]">{u.name}</p>
                            <p className="truncate text-[9px] text-[#94a9c9]">{u.email}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </PropRow>
                )}

                {/* Tags (compact in panel) */}
                {task.tags && task.tags.length > 0 && (
                  <PropRow icon={<Tag size={13} />} label="แท็ก">
                    <div className="flex flex-wrap gap-1">
                      {task.tags.map((tag) => (
                        <span key={tag.id} className="flex items-center gap-0.5 rounded-full bg-[#eef2ff] px-2 py-0.5 text-[10px] font-semibold text-[#2563eb]">
                          # {tag.name}
                        </span>
                      ))}
                    </div>
                  </PropRow>
                )}
              </div>
            </div>

            {/* ── Footer ── */}
            <div className="flex items-center justify-between border-t border-[#f0f4ff] bg-[#fafbff] px-8 py-4">
              {/* Delete */}
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-[10px] px-4 py-2 text-[12px] font-bold text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? <LoadingSpinner size="sm" /> : <Trash2 size={14} />}
                ลบงาน
              </button>

              {/* Edit */}
              <Link
                to={`/tasks/${task.id}/edit`}
                className="flex h-[38px] items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] px-5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(79,142,247,0.35)] transition-all hover:brightness-105"
              >
                <Pencil size={13} />
                แก้ไขงาน
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
