// กำหนดเส้นทางทั้งหมดของระบบ พร้อมเงื่อนไขเข้าใช้งานตามสถานะล็อกอิน
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import AppLayout from './components/layout/AppLayout'
import LoadingSpinner from './components/ui/LoadingSpinner'

/* ── Lazy-loaded pages (แต่ละ route โหลดเฉพาะเมื่อเข้าหน้านั้น) ── */
const LoginPage      = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage   = lazy(() => import('./pages/auth/RegisterPage'))
const DashboardPage  = lazy(() => import('./pages/dashboard/DashboardPage'))
const TaskListPage   = lazy(() => import('./pages/tasks/TaskListPage'))
const TaskDetailPage = lazy(() => import('./pages/tasks/TaskDetailPage'))
const TaskFormPage   = lazy(() => import('./pages/tasks/TaskFormPage'))
const CategoriesPage = lazy(() => import('./pages/categories/CategoriesPage'))
const TaggedMePage   = lazy(() => import('./pages/tasks/TaggedMePage'))

function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center py-20">
      <LoadingSpinner size="lg" />
    </div>
  )
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  const { initAuth } = useAuthStore()

  useEffect(() => {
    initAuth()
  }, [initAuth])

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />

          {/* Protected App Routes */}
          <Route
            path="/"
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="tasks" element={<TaskListPage />} />
            <Route path="tasks/new" element={<TaskFormPage />} />
            <Route path="tasks/:id" element={<TaskDetailPage />} />
            <Route path="tasks/:id/edit" element={<TaskFormPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="tagged-me" element={<TaggedMePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
