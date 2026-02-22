// ชุดฟิลเตอร์สำหรับค้นหาและกรองรายการงานตามเงื่อนไขต่าง ๆ
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { TaskFilters as Filters, Category } from '../../types'
import { TASK_PRIORITY_LABELS } from '../../utils/constants'
import { categoryService } from '../../services/category.service'

interface TaskFiltersProps {
  filters: Filters
  onChange: (filters: Filters) => void
  onReset: () => void
}

const statusOptions = [
  { value: '', label: 'สถานะทั้งหมด' },
  { value: 'todo', label: 'รอดำเนินการ' },
  { value: 'in_progress', label: 'กำลังดำเนินการ' },
  { value: 'done', label: 'เสร็จสิ้น' },
]

const priorityOptions = [
  { value: '', label: 'ความสำคัญทั้งหมด' },
  ...Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => ({ value, label })),
]

const orderingOptions = [
  { value: '-created_at', label: 'ล่าสุด' },
  { value: 'created_at', label: 'เก่าสุด' },
  { value: 'dueDate', label: 'วันกำหนด ใกล้สุด' },
  { value: '-dueDate', label: 'วันกำหนด ไกลสุด' },
  { value: '-priority', label: 'ความสำคัญ สูง-ต่ำ' },
  { value: 'title', label: 'ชื่อ A-Z' },
]

export default function TaskFiltersBar({ filters, onChange, onReset }: TaskFiltersProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [showAdvanced, setShowAdvanced] = useState(false)

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(console.error)
  }, [])

  const hasActiveFilters = !!(
    filters.search || filters.status || filters.priority || filters.categoryId
  )

  return (
    <div className="card p-4 space-y-3">
      {/* Search + Quick filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-52">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="ค้นหาชื่องาน..."
            className="input pl-9"
          />
        </div>

        <select
          value={filters.status || ''}
          onChange={(e) => onChange({ ...filters, status: e.target.value as never })}
          className="input w-auto"
        >
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <select
          value={filters.priority || ''}
          onChange={(e) => onChange({ ...filters, priority: e.target.value as never })}
          className="input w-auto"
        >
          {priorityOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <select
          value={filters.categoryId || ''}
          onChange={(e) => onChange({ ...filters, categoryId: Number(e.target.value) || '' })}
          className="input w-auto"
        >
          <option value="">หมวดหมู่ทั้งหมด</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`btn-secondary gap-2 ${showAdvanced ? 'bg-gray-100' : ''}`}
        >
          <SlidersHorizontal size={15} />
          ตัวกรองเพิ่มเติม
        </button>

        {hasActiveFilters && (
          <button onClick={onReset} className="btn-ghost gap-1.5 text-red-500 hover:bg-red-50">
            <X size={15} />
            ล้างตัวกรอง
          </button>
        )}
      </div>

      {/* Advanced Filters - ordering only */}
      {showAdvanced && (
        <div className="flex gap-3 flex-wrap pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 whitespace-nowrap">เรียงตาม</label>
            <select
              value={filters.ordering || '-created_at'}
              onChange={(e) => onChange({ ...filters, ordering: e.target.value })}
              className="input w-auto"
            >
              {orderingOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}
