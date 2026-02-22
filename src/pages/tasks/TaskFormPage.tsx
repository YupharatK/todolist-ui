// หน้าแบบฟอร์มงาน: ใช้ทั้งสร้างงานใหม่และแก้ไขงานเดิม
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft, Calendar, ChevronDown, Check, Folder,
  Plus, Search, Tag as TagIcon, Trash2, Users, X,
} from 'lucide-react'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { taskService } from '../../services/task.service'
import { categoryService } from '../../services/category.service'
import { tagService } from '../../services/tag.service'
import { userService } from '../../services/user.service'
import type { Category, Tag, User, Task, TaskStatus, TaskPriority } from '../../types'
import { toInputDate } from '../../utils/date'

const IMG_BASE = (import.meta.env.VITE_API_URL as string || '').replace('/api', '')

/* ── Zod Schema ── */
const schema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่องาน'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().optional().nullable(),
  categoryId: z.number().optional().nullable(),
})
type FormData = z.infer<typeof schema>

/* ── Status config ── */
const STATUS_OPTIONS: { value: TaskStatus; label: string; bg: string; text: string; dot: string }[] = [
  { value: 'todo',        label: 'รอดำเนินการ',    bg: 'bg-amber-50',  text: 'text-amber-700',  dot: 'bg-amber-400' },
  { value: 'in_progress', label: 'กำลังดำเนินการ', bg: 'bg-blue-50',   text: 'text-blue-700',   dot: 'bg-blue-500' },
  { value: 'done',        label: 'เสร็จสิ้น',      bg: 'bg-green-50',  text: 'text-green-700',  dot: 'bg-green-500' },
]

/* ── Priority config ── */
const PRIORITY_OPTIONS: { value: TaskPriority; label: string; color: string; dot: string }[] = [
  { value: 'low',    label: 'ต่ำ',       color: 'bg-slate-100  text-slate-600',  dot: 'bg-slate-400' },
  { value: 'medium', label: 'ปานกลาง',  color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-400' },
  { value: 'high',   label: 'สูง',       color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
  { value: 'urgent', label: 'เร่งด่วน', color: 'bg-red-100    text-red-700',    dot: 'bg-red-500' },
]

/* ── User Avatar ── */
function UserAvatar({ user, size = 'md' }: { user: User; size?: 'sm' | 'md' }) {
  const src = user.profileImageUrl
    ? user.profileImageUrl.startsWith('http') ? user.profileImageUrl : `${IMG_BASE}${user.profileImageUrl}`
    : null
  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  const cls = size === 'sm' ? 'h-6 w-6 text-[8px]' : 'h-7 w-7 text-[9px]'
  return (
    <div className={`${cls} flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#2563eb] flex items-center justify-center border-2 border-white shadow-sm`}>
      {src
        ? <img src={src} alt={user.name} className="h-full w-full object-cover" />
        : <span className="font-bold text-white">{initials}</span>
      }
    </div>
  )
}

/* ── Generic Dropdown Wrapper ── */
function Dropdown({ trigger, children, align = 'left' }: {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((o) => !o)} className="cursor-pointer">{trigger}</div>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className={`absolute z-40 mt-1.5 min-w-[180px] overflow-hidden rounded-[12px] border border-[#e8edf5] bg-white shadow-[0_8px_32px_rgba(30,58,110,0.14)] ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {children}
        </div>
      )}
    </div>
  )
}

/* ── Prop Row (right panel item) ── */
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

/* ── Assignee Picker ── */
function AssigneePicker({ allUsers, selected, onToggle }: {
  allUsers: User[]
  selected: number[]
  onToggle: (id: number) => void
}) {
  const [search, setSearch] = useState('')
  const filtered = allUsers.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  )
  const selectedUsers = allUsers.filter((u) => selected.includes(u.id))

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {selectedUsers.map((u) => (
        <span key={u.id} className="flex items-center gap-1 rounded-full bg-[#eef2ff] pl-0.5 pr-2 py-0.5 border border-[#dde5f5]">
          <UserAvatar user={u} size="sm" />
          <span className="text-[11px] font-semibold text-[#2563eb]">{u.name}</span>
          <button type="button" onClick={() => onToggle(u.id)} className="ml-0.5 text-[#94a9c9] hover:text-red-400 transition-colors">
            <X size={9} strokeWidth={2.5} />
          </button>
        </span>
      ))}
      <Dropdown
        trigger={
          <button type="button" className="flex items-center gap-1 rounded-full border border-dashed border-[#c7d6f5] px-2.5 py-1 text-[11px] font-semibold text-[#6b80a4] hover:border-[#4f8ef7] hover:text-[#2563eb] transition-all">
            <Plus size={10} strokeWidth={2.5} />
            เพิ่มผู้รับผิดชอบ
          </button>
        }
      >
        <div className="p-2">
          <div className="relative mb-1.5">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94a9c9]" />
            <input
              autoFocus
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="ค้นหา..."
              className="h-[30px] w-full rounded-[7px] border border-[#dde5f5] bg-[#f8faff] pl-7 pr-2 text-[11px] focus:border-[#4f8ef7] focus:outline-none"
            />
          </div>
          <div className="max-h-44 overflow-y-auto">
            {filtered.map((u) => {
              const sel = selected.includes(u.id)
              return (
                <div
                  key={u.id}
                  onClick={(e) => { e.stopPropagation(); onToggle(u.id) }}
                  className={`flex cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 transition-colors ${sel ? 'bg-[#eef2ff]' : 'hover:bg-[#f5f8ff]'}`}
                >
                  <UserAvatar user={u} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-[#1e3a6e]">{u.name}</p>
                    <p className="truncate text-[9px] text-[#94a9c9]">{u.email}</p>
                  </div>
                  {sel && <div className="flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full bg-[#2563eb]"><Check size={8} className="text-white" /></div>}
                </div>
              )
            })}
            {filtered.length === 0 && <p className="py-2 text-center text-[11px] text-[#b8c6de]">ไม่พบผู้ใช้</p>}
          </div>
        </div>
      </Dropdown>
    </div>
  )
}

/* ── Tag Picker (compact chip style) ── */
function TagPickerInline({ allTags, selected, onToggle, onCreate }: {
  allTags: Tag[]
  selected: number[]
  onToggle: (id: number) => void
  onCreate: (name: string) => Promise<void>
}) {
  const [input, setInput] = useState('')
  const [creating, setCreating] = useState(false)
  const filtered = allTags.filter((t) => t.name.toLowerCase().includes(input.toLowerCase()))
  const canCreate = input.trim().length > 0 && !allTags.some((t) => t.name.toLowerCase() === input.trim().toLowerCase())
  const selectedTags = allTags.filter((t) => selected.includes(t.id))

  const handleCreate = async () => {
    if (!input.trim() || creating) return
    setCreating(true)
    try { await onCreate(input.trim()); setInput('') } finally { setCreating(false) }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {selectedTags.map((tag) => (
        <span key={tag.id} className="flex items-center gap-1 rounded-full bg-[#eef2ff] px-2 py-0.5 text-[11px] font-semibold text-[#2563eb] border border-[#dde5f5]">
          # {tag.name}
          <button type="button" onClick={() => onToggle(tag.id)} className="ml-0.5 text-[#94a9c9] hover:text-red-400 transition-colors">
            <X size={9} strokeWidth={2.5} />
          </button>
        </span>
      ))}
      <Dropdown
        trigger={
          <button type="button" className="flex items-center gap-1 rounded-full border border-dashed border-[#c7d6f5] px-2.5 py-1 text-[11px] font-semibold text-[#6b80a4] hover:border-[#4f8ef7] hover:text-[#2563eb] transition-all">
            <Plus size={10} strokeWidth={2.5} />
            เพิ่มแท็ก
          </button>
        }
      >
        <div className="p-2">
          <div className="relative mb-1.5">
            <TagIcon size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94a9c9]" />
            <input
              autoFocus
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCreate() } }}
              placeholder="ค้นหาหรือสร้างแท็ก..."
              className="h-[30px] w-full rounded-[7px] border border-[#dde5f5] bg-[#f8faff] pl-7 pr-2 text-[11px] focus:border-[#4f8ef7] focus:outline-none"
            />
          </div>
          <div className="max-h-44 overflow-y-auto space-y-0.5">
            {filtered.map((tag) => {
              const sel = selected.includes(tag.id)
              return (
                <div
                  key={tag.id}
                  onClick={(e) => { e.stopPropagation(); onToggle(tag.id) }}
                  className={`flex cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 transition-colors ${sel ? 'bg-[#eef2ff]' : 'hover:bg-[#f5f8ff]'}`}
                >
                  <span className="text-[11px] font-medium text-[#1e3a6e]"># {tag.name}</span>
                  {sel && <div className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#2563eb]"><Check size={8} className="text-white" /></div>}
                </div>
              )
            })}
            {canCreate && (
              <div
                onClick={(e) => { e.stopPropagation(); handleCreate() }}
                className="flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 hover:bg-[#f5f8ff] transition-colors"
              >
                <Plus size={10} className="text-[#4f8ef7]" />
                <span className="text-[11px] font-semibold text-[#2563eb]">สร้าง "{input.trim()}"</span>
              </div>
            )}
            {filtered.length === 0 && !canCreate && <p className="py-2 text-center text-[11px] text-[#b8c6de]">ไม่พบแท็ก</p>}
          </div>
        </div>
      </Dropdown>
    </div>
  )
}

/* ═══════════════════════════════════════
   Main Form Page
═══════════════════════════════════════ */
export default function TaskFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const navigate = useNavigate()

  const [categories, setCategories]           = useState<Category[]>([])
  const [allTags, setAllTags]                 = useState<Tag[]>([])
  const [allUsers, setAllUsers]               = useState<User[]>([])
  const [selectedTagIds, setSelectedTagIds]   = useState<number[]>([])
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([])
  const [loading, setLoading]                 = useState(isEdit)
  const [deleting, setDeleting]               = useState(false)
  const [task, setTask]                       = useState<Task | null>(null)

  const {
    register, handleSubmit, control, reset, watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', status: 'todo', priority: 'medium', dueDate: null, categoryId: null },
  })

  const watchStatus   = watch('status')
  const watchPriority = watch('priority')
  const watchCategory = watch('categoryId')
  const watchDueDate  = watch('dueDate')

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(console.error)
    tagService.getTags().then(setAllTags).catch(console.error)
    userService.getUsers().then(setAllUsers).catch(console.error)

    if (isEdit && id) {
      taskService.getTask(Number(id))
        .then((t) => {
          setTask(t)
          reset({
            title: t.title,
            description: t.description || '',
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate ? toInputDate(t.dueDate) : null,
            categoryId: t.categoryId ?? null,
          })
          setSelectedTagIds(t.tags?.map((tag) => tag.id) ?? [])
          setSelectedUserIds(t.taggedUsers?.map((u) => u.id) ?? [])
        })
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [id, isEdit, reset])

  const toggleTag  = (tid: number) => setSelectedTagIds((p) => p.includes(tid) ? p.filter((x) => x !== tid) : [...p, tid])
  const toggleUser = (uid: number) => setSelectedUserIds((p) => p.includes(uid) ? p.filter((x) => x !== uid) : [...p, uid])

  const handleCreateTag = async (name: string) => {
    const newTag = await tagService.createTag(name)
    setAllTags((p) => [...p, newTag])
    setSelectedTagIds((p) => [...p, newTag.id])
  }

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, dueDate: data.dueDate || null, categoryId: data.categoryId || null, tagIds: selectedTagIds, taggedUserIds: selectedUserIds }
      if (isEdit && id) {
        await taskService.updateTask(Number(id), payload)
        navigate(`/tasks/${id}`)
      } else {
        const created = await taskService.createTask(payload)
        navigate(`/tasks/${created.id}`)
      }
    } catch (err) { console.error(err) }
  }

  const handleDelete = async () => {
    if (!id || !confirm('ต้องการลบงานนี้ใช่หรือไม่?')) return
    setDeleting(true)
    try { await taskService.deleteTask(Number(id)); navigate('/tasks') }
    catch (err) { console.error(err); setDeleting(false) }
  }

  /* derived */
  const currentStatus   = STATUS_OPTIONS.find((s) => s.value === watchStatus)   ?? STATUS_OPTIONS[0]
  const currentPriority = PRIORITY_OPTIONS.find((p) => p.value === watchPriority) ?? PRIORITY_OPTIONS[1]
  const currentCategory = categories.find((c) => c.id === watchCategory)

  /* suppress unused-variable warning for task */
  void task

  if (loading) return <div className="flex h-full items-center justify-center"><LoadingSpinner size="lg" /></div>

  return (
    <div className="flex h-full flex-col bg-[#f4f7fe]">

      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3 border-b border-[#e8edf5] bg-white px-6 py-3.5">
        <Link
          to={isEdit ? `/tasks/${id}` : '/tasks'}
          className="flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12px] font-semibold text-[#6b80a4] transition-colors hover:bg-[#f0f4ff] hover:text-[#2563eb]"
        >
          <ArrowLeft size={14} />
          {isEdit ? 'กลับ' : 'ยกเลิก'}
        </Link>
        <div className="flex-1" />
        <span className="rounded-full bg-[#f0f4ff] px-3 py-1 text-[11px] font-semibold text-[#94a9c9]">
          {isEdit ? `แก้ไขงาน #${id}` : 'สร้างงานใหม่'}
        </span>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-[960px]">

          <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_6px_32px_rgba(30,58,110,0.10)]">

            {/* ── Title ── */}
            <div className="border-b border-[#f0f4ff] px-8 pt-7 pb-5">
              <input
                {...register('title')}
                type="text"
                placeholder="ชื่องาน..."
                className="w-full bg-transparent text-[22px] font-extrabold text-[#1e3a6e] placeholder:text-[#c7d4e8] focus:outline-none"
              />
              {errors.title && (
                <p className="mt-1.5 text-[11px] font-medium text-red-500">{errors.title.message}</p>
              )}
            </div>

            {/* ── Two-column ── */}
            <div className="flex min-h-[420px] divide-x divide-[#f0f4ff]">

              {/* LEFT */}
              <div className="flex flex-1 flex-col gap-6 px-8 py-6">
                <div>
                  <p className="mb-2 text-[10.5px] font-bold uppercase tracking-widest text-[#94a9c9]">รายละเอียด</p>
                  <textarea
                    {...register('description')}
                    rows={9}
                    placeholder="เพิ่มรายละเอียดงาน..."
                    className="w-full resize-none rounded-[12px] border border-[#eef1f8] bg-[#fafbff] p-4 text-[13px] leading-relaxed text-[#1e3a6e] placeholder:text-[#c7d4e8] focus:border-[#4f8ef7] focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/15 transition-all"
                  />
                </div>
                <div>
                  <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-widest text-[#94a9c9]">แท็ก</p>
                  <TagPickerInline
                    allTags={allTags}
                    selected={selectedTagIds}
                    onToggle={toggleTag}
                    onCreate={handleCreateTag}
                  />
                </div>
              </div>

              {/* RIGHT: Properties */}
              <div className="w-[272px] flex-shrink-0 px-6 py-6">
                <p className="mb-3 text-[10.5px] font-bold uppercase tracking-widest text-[#94a9c9]">คุณสมบัติ</p>

                {/* STATUS */}
                <PropRow icon={<span className={`inline-block h-2 w-2 rounded-full ${currentStatus.dot}`} />} label="สถานะ">
                  <Controller name="status" control={control} render={({ field }) => (
                    <Dropdown trigger={
                      <button type="button" className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${currentStatus.bg} ${currentStatus.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${currentStatus.dot}`} />
                        {currentStatus.label}
                        <ChevronDown size={10} />
                      </button>
                    }>
                      <div className="py-1">
                        {STATUS_OPTIONS.map((opt) => (
                          <button key={opt.value} type="button" onClick={() => field.onChange(opt.value)}
                            className={`flex w-full items-center gap-2 px-3 py-2 text-[12px] font-semibold transition-colors hover:bg-[#f5f8ff] ${field.value === opt.value ? 'text-[#2563eb]' : 'text-[#4a5568]'}`}>
                            <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                            {opt.label}
                            {field.value === opt.value && <Check size={11} className="ml-auto text-[#2563eb]" />}
                          </button>
                        ))}
                      </div>
                    </Dropdown>
                  )} />
                </PropRow>

                {/* PRIORITY */}
                <PropRow icon={<span className={`inline-block h-2 w-2 rounded-full ${currentPriority.dot}`} />} label="ความสำคัญ">
                  <Controller name="priority" control={control} render={({ field }) => (
                    <Dropdown trigger={
                      <button type="button" className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${currentPriority.color}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${currentPriority.dot}`} />
                        {currentPriority.label}
                        <ChevronDown size={10} />
                      </button>
                    }>
                      <div className="py-1">
                        {PRIORITY_OPTIONS.map((opt) => (
                          <button key={opt.value} type="button" onClick={() => field.onChange(opt.value)}
                            className={`flex w-full items-center gap-2 px-3 py-2 text-[12px] font-semibold transition-colors hover:bg-[#f5f8ff] ${field.value === opt.value ? 'text-[#2563eb]' : 'text-[#4a5568]'}`}>
                            <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                            {opt.label}
                            {field.value === opt.value && <Check size={11} className="ml-auto text-[#2563eb]" />}
                          </button>
                        ))}
                      </div>
                    </Dropdown>
                  )} />
                </PropRow>

                {/* CATEGORY */}
                <PropRow icon={<Folder size={13} />} label="หมวดหมู่">
                  <Controller name="categoryId" control={control} render={({ field }) => (
                    <Dropdown trigger={
                      <button type="button" className="flex items-center gap-1.5 rounded-full border border-[#e8edf5] bg-[#fafbff] px-3 py-1 text-[11px] font-semibold text-[#4a5568] hover:border-[#4f8ef7] hover:text-[#2563eb] transition-all">
                        {currentCategory
                          ? <><span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: currentCategory.color }} />{currentCategory.name}</>
                          : <span className="text-[#b8c6de]">ไม่ระบุ</span>}
                        <ChevronDown size={10} />
                      </button>
                    }>
                      <div className="max-h-52 overflow-y-auto py-1">
                        <button type="button" onClick={() => field.onChange(null)}
                          className={`flex w-full items-center gap-2 px-3 py-2 text-[12px] transition-colors hover:bg-[#f5f8ff] ${!field.value ? 'font-semibold text-[#2563eb]' : 'text-[#6b80a4]'}`}>
                          ไม่ระบุหมวดหมู่
                          {!field.value && <Check size={11} className="ml-auto text-[#2563eb]" />}
                        </button>
                        {categories.map((c) => (
                          <button key={c.id} type="button" onClick={() => field.onChange(c.id)}
                            className={`flex w-full items-center gap-2 px-3 py-2 text-[12px] font-semibold transition-colors hover:bg-[#f5f8ff] ${field.value === c.id ? 'text-[#2563eb]' : 'text-[#4a5568]'}`}>
                            <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                            {c.name}
                            {field.value === c.id && <Check size={11} className="ml-auto text-[#2563eb]" />}
                          </button>
                        ))}
                      </div>
                    </Dropdown>
                  )} />
                </PropRow>

                {/* DUE DATE */}
                <PropRow icon={<Calendar size={13} />} label="กำหนดส่ง">
                  <Controller name="dueDate" control={control} render={({ field }) => (
                    <div className="relative">
                      <input
                        type="date"
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value || null)}
                        className="h-[30px] w-full rounded-[8px] border border-[#e8edf5] bg-[#fafbff] px-3 text-[11px] font-semibold text-[#4a5568] focus:border-[#4f8ef7] focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/15 transition-all"
                      />
                      {watchDueDate && (
                        <button type="button" onClick={() => field.onChange(null)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#b8c6de] hover:text-red-400 transition-colors">
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  )} />
                </PropRow>

                {/* ASSIGNEES */}
                <PropRow icon={<Users size={13} />} label="ผู้รับผิดชอบ">
                  <AssigneePicker allUsers={allUsers} selected={selectedUserIds} onToggle={toggleUser} />
                </PropRow>
              </div>
            </div>

            {/* ── Footer ── */}
            <div className="flex items-center justify-between border-t border-[#f0f4ff] bg-[#fafbff] px-8 py-4">
              <div>
                {isEdit && (
                  <button type="button" onClick={handleDelete} disabled={deleting}
                    className="flex items-center gap-2 rounded-[10px] px-4 py-2 text-[12px] font-bold text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50">
                    {deleting ? <LoadingSpinner size="sm" /> : <Trash2 size={14} />}
                    ลบงาน
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <Link to={isEdit ? `/tasks/${id}` : '/tasks'}
                  className="flex h-[38px] items-center rounded-[10px] border border-[#dde5f5] px-5 text-[12px] font-semibold text-[#6b80a4] transition-colors hover:bg-[#f0f4ff] hover:text-[#1e3a6e]">
                  ยกเลิก
                </Link>
                <button type="submit" disabled={isSubmitting}
                  className="flex h-[38px] items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] px-5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(79,142,247,0.35)] transition-all hover:brightness-105 disabled:opacity-60">
                  {isSubmitting && <LoadingSpinner size="sm" />}
                  {isEdit ? 'บันทึกการแก้ไข' : 'สร้างงาน'}
                </button>
              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  )
}
