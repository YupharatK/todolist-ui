// หน้าเข้าสู่ระบบ: รับอีเมล/รหัสผ่าน ตรวจสอบ 
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ClipboardList, Eye, EyeOff, Lock, Mail, PenLine } from 'lucide-react'
import { authService } from '../../services/auth.service'
import { useAuthStore } from '../../store/authStore'

const schema = z.object({
  email: z.string().email('รูปแบบอีเมลไม่ถูกต้อง'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
})

type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setUser } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setError('')
    try {
      const res = await authService.login(data)
      setUser(res.user)
      navigate('/dashboard')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setError(axiosErr.response?.data?.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง')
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
            ยินดีต้อนรับกลับ!
          </h2>
          <p className="mt-1.5 text-[15px] font-medium text-[#6b80a4]">
            มาจัดการงานของคุณกันเถอะ
          </p>
        </div>

        {/* Card */}
        <div className="rounded-[28px] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(30,58,110,0.12)] sm:px-10 sm:py-10">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                  placeholder="•••••••"
                  autoComplete="current-password"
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

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 flex h-[52px] w-full items-center justify-center rounded-[13px] bg-gradient-to-r from-[#4f8ef7] to-[#2563eb] text-[16px] font-bold text-white shadow-[0_8px_24px_rgba(79,142,247,0.4)] transition-all hover:shadow-[0_10px_30px_rgba(79,142,247,0.55)] hover:brightness-105 disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  กำลังเข้าสู่ระบบ...
                </span>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-[14px] text-[#7d93b5]">
            ยังไม่มีบัญชี?{' '}
            <Link to="/register" className="font-bold text-[#4f8ef7] hover:text-[#2563eb] transition-colors">
              สมัครสมาชิก
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
