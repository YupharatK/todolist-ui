// เมนูด้านข้าง: นำทางหน้า แสดงข้อมูลผู้ใช้ และลิงก์หมวดหมู่
import { NavLink, useNavigate } from 'react-router-dom'
import { AtSign, ClipboardList, LayoutDashboard, ListTodo, LogOut, PenLine, Plus, Tag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { categoryService } from '../../services/category.service'
import { taskService } from '../../services/task.service'
import type { Category } from '../../types'

const IMG_BASE = (import.meta.env.VITE_API_URL as string || '').replace('/api', '')

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [taggedCount, setTaggedCount] = useState<number>(0)

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(() => {})
    taskService.getTaggedTasks().then((tasks) => setTaggedCount(tasks.length)).catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const avatarSrc = user?.profileImageUrl
    ? user.profileImageUrl.startsWith('http')
      ? user.profileImageUrl
      : `${IMG_BASE}${user.profileImageUrl}`
    : null

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  return (
    <aside className="flex h-screen w-[255px] flex-shrink-0 flex-col bg-white border-r border-[#e8edf5] shadow-[2px_0_16px_rgba(30,58,110,0.06)]">

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-[64px] border-b border-[#eef1f8]">
        <div className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#4f8ef7] to-[#2563eb] shadow-[0_4px_12px_rgba(79,142,247,0.35)]">
          <ClipboardList size={18} className="text-white" />
          <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#f97316]">
            <PenLine size={8} className="text-white" />
          </div>
        </div>
        <span className="text-[17px] font-extrabold tracking-tight text-[#1e3a6e]">CheckIt</span>
      </div>

      {/* User Profile */}
      <div className="flex flex-col items-center gap-2.5 border-b border-[#eef1f8] px-5 py-5">
        <div className="relative">
          <div className="h-[62px] w-[62px] overflow-hidden rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#2563eb] flex items-center justify-center shadow-[0_4px_16px_rgba(79,142,247,0.3)]">
            {avatarSrc ? (
              <img src={avatarSrc} alt={user?.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-[20px] font-extrabold text-white">{initials}</span>
            )}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[#22c55e] border-2 border-white" />
        </div>
        <div className="text-center">
          <p className="text-[13.5px] font-bold text-[#1e3a6e] leading-snug">{user?.name || 'ผู้ใช้'}</p>
          <p className="text-[11px] text-[#94a9c9] truncate max-w-[180px]">{user?.email}</p>
        </div>
      </div>

      {/* Scrollable Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">

        {/* VIEWS */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-widest text-[#b8c6de]">
            มุมมอง
          </p>
          <div className="space-y-0.5">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-[#eef3ff] text-[#2563eb]'
                    : 'text-[#6b80a4] hover:bg-[#f5f8ff] hover:text-[#1e3a6e]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[8px] transition-all ${isActive ? 'bg-[#2563eb]' : 'bg-[#f0f4ff]'}`}>
                    <LayoutDashboard size={14} className={isActive ? 'text-white' : 'text-[#4f8ef7]'} />
                  </span>
                  แดชบอร์ด
                </>
              )}
            </NavLink>
            <NavLink
              to="/tasks"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-[#eef3ff] text-[#2563eb]'
                    : 'text-[#6b80a4] hover:bg-[#f5f8ff] hover:text-[#1e3a6e]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[8px] transition-all ${isActive ? 'bg-[#2563eb]' : 'bg-[#f0f4ff]'}`}>
                    <ListTodo size={14} className={isActive ? 'text-white' : 'text-[#4f8ef7]'} />
                  </span>
                  รายการงาน
                </>
              )}
            </NavLink>
            <NavLink
              to="/tagged-me"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-[#f3f0ff] text-[#7c3aed]'
                    : 'text-[#6b80a4] hover:bg-[#f5f8ff] hover:text-[#1e3a6e]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[8px] transition-all ${isActive ? 'bg-[#7c3aed]' : 'bg-[#f3f0ff]'}`}>
                    <AtSign size={14} className={isActive ? 'text-white' : 'text-[#7c3aed]'} />
                  </span>
                  <span className="flex-1">รายการแท็ก</span>
                  {taggedCount > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#7c3aed] px-1.5 text-[10px] font-bold text-white">
                      {taggedCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          </div>
        </div>

        {/* CATEGORIES */}
        <div>
          <div className="mb-2 flex items-center justify-between px-3">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#b8c6de]">
              หมวดหมู่
            </p>
            <NavLink
              to="/categories"
              className="flex h-5 w-5 items-center justify-center rounded-full bg-[#eef3ff] text-[#4f8ef7] hover:bg-[#dce8ff] transition-colors"
            >
              <Plus size={11} />
            </NavLink>
          </div>
          <div className="space-y-0.5">
            {categories.length > 0 ? (
              categories.slice(0, 8).map((cat) => (
                <NavLink
                  key={cat.id}
                  to={`/tasks?categoryId=${cat.id}`}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[12.5px] font-medium transition-all ${
                      isActive
                        ? 'bg-[#eef3ff] text-[#2563eb]'
                        : 'text-[#6b80a4] hover:bg-[#f5f8ff] hover:text-[#1e3a6e]'
                    }`
                  }
                >
                  <span
                    className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[8px]"
                    style={{ backgroundColor: `${cat.color}22` }}
                  >
                    <Tag size={13} style={{ color: cat.color }} />
                  </span>
                  <span className="flex-1 truncate">{cat.name}</span>
                  {cat.task_count != null && (
                    <span
                      className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      {cat.task_count}
                    </span>
                  )}
                </NavLink>
              ))
            ) : (
              <p className="px-3 py-2 text-[12px] text-[#b8c6de]">ยังไม่มีหมวดหมู่</p>
            )}
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="border-t border-[#eef1f8] px-3 py-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-semibold text-[#f87171] transition-colors hover:bg-red-50"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-red-50">
            <LogOut size={14} className="text-[#f87171]" />
          </span>
          ออกจากระบบ
        </button>
      </div>
    </aside>
  )
}
