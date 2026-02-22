// แถบหัวหน้าจอ: แสดงชื่อหน้า ค้นหา และปุ่ม action บนแต่ละหน้า
import { Bell, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

interface HeaderProps {
  title: string
  subtitle?: string
  showAddTask?: boolean
  showNotification?: boolean
}

export default function Header({ title, subtitle, showAddTask = false, showNotification = false }: HeaderProps) {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/tasks?search=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <header className="flex h-[64px] items-center justify-between bg-white border-b border-[#e8edf5] px-6 shadow-[0_1px_8px_rgba(30,58,110,0.06)]">
      <div>
        <h1 className="text-[17px] font-extrabold text-[#1e3a6e] leading-none">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-[12px] font-medium text-[#94a9c9]">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        {/* Search */}
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a9c9]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหางาน..."
            className="h-[36px] w-[200px] rounded-[10px] border border-[#dde5f5] bg-[#f5f8ff] pl-8 pr-4 text-[13px] text-[#1e3a6e] placeholder:text-[#b8c6de] focus:border-[#4f8ef7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/20 transition-all"
          />
        </form>

        {/* Add Task */}
        {showAddTask && (
          <Link
            to="/tasks/new"
            className="flex h-[36px] items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] px-3.5 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(79,142,247,0.35)] hover:brightness-105 transition-all"
          >
            <Plus size={14} />
            เพิ่มงาน
          </Link>
        )}

        {/* Notification */}
        {showNotification && (
          <button className="relative flex h-[36px] w-[36px] items-center justify-center rounded-[10px] border border-[#dde5f5] bg-white text-[#94a9c9] hover:border-[#4f8ef7] hover:text-[#4f8ef7] transition-colors">
            <Bell size={16} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#f97316]" />
          </button>
        )}
      </div>
    </header>
  )
}
