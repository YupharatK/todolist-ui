// หน้าสมัครสมาชิก: กรอกข้อมูลผู้ใช้ อัปโหลดรูป และสร้างบัญชีใหม่
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, ClipboardList, Eye, EyeOff, Lock, Mail, PenLine, User, X } from 'lucide-react'
import { authService } from '../../services/auth.service'

// API: รหัสผ่านต้อง 6-8 ตัว, รูปต้องเป็น jpg/jpeg/png/gif 
const schema = z.object({
  name: z.string().min(2, 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร'),
  email: z.string().email('รูปแบบอีเมลไม่ถูกต้อง'),
  password: z
    .string()
    .min(6, 'รหัสผ่านต้องมี 6-8 ตัวอักษร')
    .max(8, 'รหัสผ่านต้องมีไม่เกิน 8 ตัวอักษร'),
  confirmPassword: z.string().min(1, 'กรุณายืนยันรหัสผ่าน'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'รหัสผ่านไม่ตรงกัน',
  path: ['confirmPassword'],
})

type FormData = z.infer<typeof schema>

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']

export default function RegisterPage() {
  const [showPwd, setShowPwd] = useState(false)
  const [showConfirmPwd, setShowConfirmPwd] = useState(false)
  const [error, setError] = useState('')
  const [profileImage, setProfileImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [imageError, setImageError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setImageError('รองรับเฉพาะไฟล์ .jpg, .jpeg, .png, .gif')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('ขนาดไฟล์ต้องไม่เกิน 5MB')
      return
    }
    setImageError('')
    setProfileImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setProfileImage(null)
    setPreview(null)
    setImageError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const onSubmit = async (data: FormData) => {
    setError('')
    try {
      await authService.register(
        { name: data.name, email: data.email, password: data.password },
        profileImage ?? undefined,
      )
      navigate('/login?registered=true')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setError(axiosErr.response?.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
    }
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10 md:py-14"
      style={{
        backgroundColor: '#f0f4ff',
        backgroundImage: 'radial-gradient(circle, #bcc8e8 1.5px, transparent 1.5px)',
        backgroundSize: '22px 22px',
      }}
    >
      <div className="mx-auto w-full max-w-[460px]">
        {/* Logo + App name */}
        <div className="mb-5 text-center">
          <div className="relative mx-auto mb-3 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-gradient-to-br from-[#4f8ef7] to-[#2563eb] shadow-[0_12px_32px_rgba(79,142,247,0.45)]">
            <ClipboardList size={30} className="text-white" />
            <div className="absolute -bottom-2 -right-2 flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#f97316] shadow-[0_4px_10px_rgba(249,115,22,0.45)]">
              <PenLine size={13} className="text-white" />
            </div>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-[#1e3a6e]">
            CheckIt
          </h1>
        </div>

        {/* Heading outside card */}
        <div className="mb-6 text-center">
          <h2 className="text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-[#1e3a6e]">
            สมัครสมาชิก
          </h2>
          <p className="mt-1.5 text-[15px] font-medium text-[#6b80a4]">
            เริ่มจัดการงานของคุณได้เลย
          </p>
        </div>

        {/* Card */}
        <div className="rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(30,58,110,0.12)] sm:px-10 sm:py-10">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Profile image picker */}
          <div className="mb-6 flex flex-col items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#c5d3ea] bg-[#f5f8ff] transition-all hover:border-[#4f8ef7] hover:bg-[#eef3ff]"
              >
                {preview ? (
                  <img src={preview} alt="preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <User size={28} className="text-[#94a9c9] group-hover:text-[#4f8ef7]" />
                  </div>
                )}
                {/* Camera overlay */}
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 transition-all group-hover:bg-black/20">
                  <Camera size={20} className="text-white opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </button>

              {/* Remove button */}
              {preview && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition-colors hover:bg-red-600"
                >
                  <X size={12} />
                </button>
              )}

              {/* Camera badge */}
              {!preview && (
                <div className="pointer-events-none absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#4f8ef7] shadow-[0_2px_8px_rgba(79,142,247,0.4)]">
                  <Camera size={14} className="text-white" />
                </div>
              )}
            </div>

            <p className="text-[12px] text-[#94a9c9]">
              {preview ? profileImage?.name : 'อัปโหลดรูปโปรไฟล์ (ไม่บังคับ)'}
            </p>
            {imageError && <p className="text-[12px] text-red-500">{imageError}</p>}

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.gif"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-[#374869]">
                ชื่อ
              </label>
              <div className="relative">
                <User
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a9c9]"
                />
                <input
                  {...register('name')}
                  type="text"
                  className="h-[50px] w-full rounded-[12px] border border-[#dde5f5] bg-[#f5f8ff] pl-10 pr-4 text-[15px] text-[#1e3a6e] placeholder:text-[#a8bbd8] focus:border-[#4f8ef7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/20 transition-all"
                  placeholder="ชื่อ"
                  autoComplete="name"
                />
              </div>
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-[#374869]">
                อีเมล
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a9c9]"
                />
                <input
                  {...register('email')}
                  type="email"
                  className="h-[50px] w-full rounded-[12px] border border-[#dde5f5] bg-[#f5f8ff] pl-10 pr-4 text-[15px] text-[#1e3a6e] placeholder:text-[#a8bbd8] focus:border-[#4f8ef7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/20 transition-all"
                  placeholder="hello@example.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-[#374869]">
                รหัสผ่าน
                <span className="ml-1.5 text-[12px] font-normal text-[#94a9c9]">(6-8 ตัวอักษร)</span>
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a9c9]"
                />
                <input
                  {...register('password')}
                  type={showPwd ? 'text' : 'password'}
                  className="h-[50px] w-full rounded-[12px] border border-[#dde5f5] bg-[#f5f8ff] pl-10 pr-11 text-[15px] text-[#1e3a6e] placeholder:text-[#a8bbd8] focus:border-[#4f8ef7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/20 transition-all"
                  placeholder="6-8 ตัวอักษร"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94a9c9] hover:text-[#4f8ef7] transition-colors"
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-[#374869]">
                ยืนยันรหัสผ่าน
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a9c9]"
                />
                <input
                  {...register('confirmPassword')}
                  type={showConfirmPwd ? 'text' : 'password'}
                  className="h-[50px] w-full rounded-[12px] border border-[#dde5f5] bg-[#f5f8ff] pl-10 pr-11 text-[15px] text-[#1e3a6e] placeholder:text-[#a8bbd8] focus:border-[#4f8ef7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4f8ef7]/20 transition-all"
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94a9c9] hover:text-[#4f8ef7] transition-colors"
                >
                  {showConfirmPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 flex h-[52px] w-full items-center justify-center gap-2 rounded-[13px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] text-[16px] font-bold text-white shadow-[0_8px_24px_rgba(79,142,247,0.4)] transition-all hover:shadow-[0_10px_30px_rgba(79,142,247,0.55)] hover:brightness-105 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  กำลังสมัคร...
                </>
              ) : (
                'สมัครสมาชิก'
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-[14px] text-[#7d93b5]">
            มีบัญชีอยู่แล้ว?{' '}
            <Link to="/login" className="font-bold text-[#4f8ef7] hover:text-[#2563eb] transition-colors">
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
