// หน้าแดชบอร์ด: สรุปภาพรวมงาน สถิติ และรายการสำคัญล่าสุด
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle, CheckCircle2, Clock, ListTodo, Plus, TrendingUp, Zap,
} from 'lucide-react'
import Header from '../../components/layout/Header'
import { taskService } from '../../services/task.service'
import { computeDashboardStats } from '../../services/dashboard.service'
import type { Task, DashboardStats } from '../../types'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { TASK_PRIORITY_COLORS, TASK_PRIORITY_LABELS, TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../utils/constants'
import { getDueDateLabel } from '../../utils/date'
import { useAuth } from '../../hooks/useAuth'

/* ── Stat Card ── */
interface StatCardProps {
  label: string
  value: number
  icon: React.ElementType
  iconBg: string
  iconColor: string
  link?: string
}

function StatCard({ label, value, icon: Icon, iconBg, iconColor, link }: StatCardProps) {
  const content = (
    <div className="flex items-center justify-between rounded-[18px] bg-white p-5 shadow-[0_4px_20px_rgba(30,58,110,0.08)] transition-all hover:shadow-[0_8px_28px_rgba(30,58,110,0.13)] hover:-translate-y-0.5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#94a9c9]">{label}</p>
        <p className="mt-1.5 text-[30px] font-extrabold leading-none text-[#1e3a6e]">{value}</p>
      </div>
      <div className={`flex h-12 w-12 items-center justify-center rounded-[14px] ${iconBg}`}>
        <Icon size={22} className={iconColor} />
      </div>
    </div>
  )
  return link ? <Link to={link} className="block">{content}</Link> : content
}

/* ── Task Row ── */
function TaskRow({ task }: { task: Task }) {
  const due = getDueDateLabel(task.dueDate)
  return (
    <Link
      to={`/tasks/${task.id}`}
      className="flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-[#f5f8ff] group"
    >
      <div className={`h-2 w-2 flex-shrink-0 rounded-full ${
        task.status === 'done' ? 'bg-green-400' :
        task.status === 'in_progress' ? 'bg-blue-400' : 'bg-amber-400'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-[#1e3a6e] truncate group-hover:text-[#2563eb] transition-colors">
          {task.title}
        </p>
        <div className="mt-0.5 flex items-center gap-2">
          {task.Category && (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: task.Category.color }}
            >
              {task.Category.name}
            </span>
          )}
          <span className={`text-[11px] font-medium ${due.color}`}>{due.label}</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${TASK_PRIORITY_COLORS[task.priority]}`}>
          {TASK_PRIORITY_LABELS[task.priority]}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${TASK_STATUS_COLORS[task.status]}`}>
          {TASK_STATUS_LABELS[task.status]}
        </span>
      </div>
    </Link>
  )
}

/* ── Main Page ── */
export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    taskService.getTasks()
      .then((data) => {
        setTasks(data)
        setStats(computeDashboardStats(data))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'อรุณสวัสดิ์'
    if (h < 18) return 'สวัสดีตอนบ่าย'
    return 'สวัสดีตอนเย็น'
  }

  const name = user?.name?.split(' ')[0] || ''

  const priorityBreakdown = (['urgent', 'high', 'medium', 'low'] as const).map((p) => ({
    priority: p,
    count: tasks.filter((t) => t.priority === p).length,
  }))

  const categoryMap = new Map<string, { name: string; color: string; count: number }>()
  for (const task of tasks) {
    if (task.Category) {
      const key = String(task.categoryId)
      if (categoryMap.has(key)) categoryMap.get(key)!.count++
      else categoryMap.set(key, { name: task.Category.name, color: task.Category.color, count: 1 })
    }
  }
  const categoryBreakdown = Array.from(categoryMap.values()).sort((a, b) => b.count - a.count)

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6)

  return (
    <div className="flex h-full flex-col">
      <Header
        title="แดชบอร์ด"
        subtitle={`${greeting()}, ${name}! วันนี้มีงานรออยู่`}
        showAddTask
      />

      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : stats ? (
          <div className="space-y-5">

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="งานทั้งหมด"  value={stats.total}       icon={ListTodo}     iconBg="bg-blue-50"   iconColor="text-blue-500"   link="/tasks" />
              <StatCard label="รอดำเนินการ" value={stats.todo}        icon={Clock}        iconBg="bg-amber-50"  iconColor="text-amber-500"  link="/tasks?status=todo" />
              <StatCard label="กำลังทำ"     value={stats.in_progress} icon={Zap}          iconBg="bg-violet-50" iconColor="text-violet-500" link="/tasks?status=in_progress" />
              <StatCard label="เสร็จสิ้น"    value={stats.done}        icon={CheckCircle2} iconBg="bg-green-50"  iconColor="text-green-500"  link="/tasks?status=done" />
            </div>

            {/* ── Overdue + Completion ── */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <StatCard label="เกินกำหนด" value={stats.overdue} icon={AlertCircle} iconBg="bg-red-50" iconColor="text-red-500" />

              <div className="lg:col-span-3 rounded-[18px] bg-white p-5 shadow-[0_4px_20px_rgba(30,58,110,0.08)]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#94a9c9]">อัตราความสำเร็จ</p>
                    <p className="mt-1.5 text-[30px] font-extrabold leading-none text-[#1e3a6e]">
                      {stats.completionRate.toFixed(1)}%
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-emerald-50">
                    <TrendingUp size={22} className="text-emerald-500" />
                  </div>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#f0f4ff]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4f8ef7] to-[#22c55e] transition-all duration-700"
                    style={{ width: `${Math.min(stats.completionRate, 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-right text-[11px] text-[#94a9c9]">
                  {stats.done} / {stats.total} งาน
                </p>
              </div>
            </div>

            {/* ── Bottom ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Recent Tasks */}
              <div className="lg:col-span-2 rounded-[18px] bg-white p-5 shadow-[0_4px_20px_rgba(30,58,110,0.08)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[14px] font-extrabold text-[#1e3a6e]">งานล่าสุด</h3>
                  <Link
                    to="/tasks/new"
                    className="flex items-center gap-1.5 rounded-[9px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] px-3 py-1.5 text-[12px] font-bold text-white shadow-[0_3px_10px_rgba(79,142,247,0.35)] hover:brightness-105 transition-all"
                  >
                    <Plus size={12} />
                    เพิ่มงาน
                  </Link>
                </div>

                {recentTasks.length > 0 ? (
                  <div className="space-y-0.5">
                    {recentTasks.map((task) => <TaskRow key={task.id} task={task} />)}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f4ff]">
                      <ListTodo size={22} className="text-[#94a9c9]" />
                    </div>
                    <p className="text-[13px] font-medium text-[#94a9c9]">ยังไม่มีงาน</p>
                    <Link to="/tasks/new" className="mt-2 text-[12px] font-bold text-[#4f8ef7] hover:text-[#2563eb]">
                      สร้างงานแรก →
                    </Link>
                  </div>
                )}

                {recentTasks.length > 0 && (
                  <Link to="/tasks" className="mt-4 block text-center text-[12px] font-bold text-[#4f8ef7] hover:text-[#2563eb] transition-colors">
                    ดูงานทั้งหมด →
                  </Link>
                )}
              </div>

              {/* Right Side */}
              <div className="space-y-4">
                {/* Priority */}
                <div className="rounded-[18px] bg-white p-5 shadow-[0_4px_20px_rgba(30,58,110,0.08)]">
                  <h3 className="mb-4 text-[14px] font-extrabold text-[#1e3a6e]">ตามความสำคัญ</h3>
                  <div className="space-y-3">
                    {priorityBreakdown.map((item) => (
                      <div key={item.priority} className="flex items-center gap-2.5">
                        <span className={`w-[76px] flex-shrink-0 rounded-full px-2 py-0.5 text-center text-[10px] font-bold ${TASK_PRIORITY_COLORS[item.priority]}`}>
                          {TASK_PRIORITY_LABELS[item.priority]}
                        </span>
                        <div className="flex-1 h-1.5 overflow-hidden rounded-full bg-[#f0f4ff]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] transition-all duration-500"
                            style={{ width: stats.total ? `${(item.count / stats.total) * 100}%` : '0%' }}
                          />
                        </div>
                        <span className="w-4 text-right text-[12px] font-bold text-[#374869]">{item.count}</span>
                      </div>
                    ))}
                    {priorityBreakdown.every((i) => i.count === 0) && (
                      <p className="py-3 text-center text-[12px] text-[#94a9c9]">ยังไม่มีข้อมูล</p>
                    )}
                  </div>
                </div>

                {/* Category */}
                {categoryBreakdown.length > 0 && (
                  <div className="rounded-[18px] bg-white p-5 shadow-[0_4px_20px_rgba(30,58,110,0.08)]">
                    <h3 className="mb-4 text-[14px] font-extrabold text-[#1e3a6e]">ตามหมวดหมู่</h3>
                    <div className="space-y-2.5">
                      {categoryBreakdown.slice(0, 5).map((item) => (
                        <div key={item.name} className="flex items-center gap-2.5">
                          <span className="h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="flex-1 truncate text-[12.5px] font-medium text-[#374869]">{item.name}</span>
                          <span
                            className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: item.color }}
                          >
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-20 text-[#94a9c9]">
            ไม่สามารถโหลดข้อมูลได้
          </div>
        )}
      </div>
    </div>
  )
}
