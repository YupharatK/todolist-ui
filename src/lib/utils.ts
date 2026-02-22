// ยูทิลิตี้รวม className ของ Tailwind ให้ต่อและชนกันอย่างถูกต้อง
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
