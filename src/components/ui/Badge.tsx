// คอมโพเนนต์ badge กลางสำหรับแสดงป้ายสถานะหรือข้อมูลสั้น ๆ
import { cn } from '../../lib/utils'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'outline'
}

export default function Badge({ children, className, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={cn(
        'badge',
        variant === 'outline' && 'bg-transparent border',
        className
      )}
    >
      {children}
    </span>
  )
}
