// โครงเลย์เอาต์หลักหลังล็อกอิน: sidebar ซ้าย และพื้นที่เนื้อหาหลักด้านขวา
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function AppLayout() {
  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        backgroundColor: '#f0f4ff',
        backgroundImage: 'radial-gradient(circle, #bcc8e8 1.5px, transparent 1.5px)',
        backgroundSize: '22px 22px',
      }}
    >
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
