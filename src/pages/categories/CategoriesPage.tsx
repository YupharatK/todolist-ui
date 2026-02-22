// หน้าจัดการหมวดหมู่: เพิ่ม แก้ไข ลบ และดูจำนวนงานในแต่ละหมวด
import { useEffect, useState } from 'react'
import { Plus, Tag, Pencil, Trash2 } from 'lucide-react'
import Header from '../../components/layout/Header'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { categoryService } from '../../services/category.service'
import type { Category, CategoryFormData } from '../../types'
import { CATEGORY_COLORS } from '../../utils/constants'

function CategoryForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Category
  onSave: (data: CategoryFormData) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name || '')
  const [color, setColor] = useState(initial?.color || CATEGORY_COLORS[0])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('กรุณากรอกชื่อหมวดหมู่'); return }
    setSaving(true)
    try {
      await onSave({ name: name.trim(), color })
    } catch {
      setError('เกิดข้อผิดพลาด')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">ชื่อหมวดหมู่</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input"
          placeholder="เช่น งานบ้าน, โปรเจกงาน"
          autoFocus
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">สี</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      {/* Preview */}
      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
        <span className="text-sm text-gray-500">ตัวอย่าง:</span>
        <span
          className="text-xs px-3 py-1 rounded-full text-white font-medium"
          style={{ backgroundColor: color }}
        >
          {name || 'ชื่อหมวดหมู่'}
        </span>
      </div>
      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={saving} className="btn-primary gap-2">
          {saving && <LoadingSpinner size="sm" className="border-white/30 border-t-white" />}
          บันทึก
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary">ยกเลิก</button>
      </div>
    </form>
  )
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Category | undefined>()

  const load = () => {
    categoryService.getCategories()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSave = async (data: CategoryFormData) => {
    if (editTarget) {
      const updated = await categoryService.updateCategory(editTarget.id, data)
      setCategories((prev) => prev.map((c) => (c.id === editTarget.id ? updated : c)))
    } else {
      const created = await categoryService.createCategory(data)
      setCategories((prev) => [...prev, created])
    }
    setModalOpen(false)
    setEditTarget(undefined)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('ต้องการลบหมวดหมู่นี้ใช่หรือไม่? งานในหมวดหมู่จะยังคงอยู่')) return
    await categoryService.deleteCategory(id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div>
      <Header title="หมวดหมู่" subtitle="จัดการหมวดหมู่งาน" />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-gray-500">{categories.length} หมวดหมู่</p>
          <button
            onClick={() => { setEditTarget(undefined); setModalOpen(true) }}
            className="btn-primary gap-2"
          >
            <Plus size={16} />
            เพิ่มหมวดหมู่
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="ยังไม่มีหมวดหมู่"
            description="สร้างหมวดหมู่เพื่อจัดระเบียบงานของคุณ"
            action={
              <button
                onClick={() => setModalOpen(true)}
                className="btn-primary gap-2"
              >
                <Plus size={16} /> เพิ่มหมวดหมู่แรก
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="card p-4 group hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: cat.color + '20' }}
                  >
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setEditTarget(cat); setModalOpen(true) }}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <h3 className="font-medium text-gray-800 mb-1">{cat.name}</h3>
                <p className="text-sm text-gray-400">{cat.task_count} งาน</p>
                <div className="mt-3 h-1 rounded-full bg-gray-100">
                  <div
                    className="h-1 rounded-full transition-all"
                    style={{ backgroundColor: cat.color, width: '60%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(undefined) }}
        title={editTarget ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
      >
        <CategoryForm
          initial={editTarget}
          onSave={handleSave}
          onCancel={() => { setModalOpen(false); setEditTarget(undefined) }}
        />
      </Modal>
    </div>
  )
}
