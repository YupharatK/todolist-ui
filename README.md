# CheckIt Todo List UI

Frontend สำหรับระบบจัดการงาน (Todo/Task Management) ที่เน้นใช้งานง่ายและรองรับการทำงานร่วมกันเบื้องต้น เช่น การแท็กผู้ใช้ในงานและติดตามงานที่ถูกแท็กถึงฉัน

## โปรเจกต์นี้คืออะไร

`CheckIt` เป็นเว็บแอปฝั่ง Frontend ที่เชื่อมต่อกับ REST API สำหรับจัดการงาน โดยครอบคลุม flow หลักของผู้ใช้งานทั่วไป:

- สมัครสมาชิก/เข้าสู่ระบบ
- สร้างและจัดการงาน
- จัดหมวดหมู่และแท็ก
- ดูภาพรวมงานผ่านแดชบอร์ด
- ติดตามงานที่ถูกแท็กถึงผู้ใช้

## ฟีเจอร์เด่น

- ระบบยืนยันตัวตน: Login/Register พร้อมเก็บ session ผ่าน token
- จัดการงานครบวงจร: สร้าง, ดูรายละเอียด, แก้ไข, ลบ, เปลี่ยนสถานะ
- สถานะงานแบบชัดเจน: `todo`, `in_progress`, `done`
- ตั้งค่าความสำคัญงาน: `low`, `medium`, `high`, `urgent`
- จัดหมวดหมู่งานและจัดการหมวดหมู่ (CRUD)
- จัดการแท็กของงาน (CRUD)
- ระบุผู้ที่เกี่ยวข้องในงาน (tagged users)
- หน้า `Tagged Me` สำหรับดูงานที่ถูกแท็กถึงฉัน
- Dashboard สรุปสถิติ เช่น งานทั้งหมด, ค้างทำ, กำลังทำ, เสร็จแล้ว, เกินกำหนด
- ค้นหาและกรองงานตามสถานะ/หมวดหมู่/ความสำคัญ

## เทคโนโลยีที่ใช้

- React 19
- TypeScript
- Vite
- React Router
- Zustand (state management)
- Axios (เรียก API)
- React Hook Form + Zod (form + validation)
- Tailwind CSS
- date-fns (จัดการวันที่)
- Lucide React (ไอคอน)

## โครงสร้างหลักของโปรเจกต์

- `src/pages` หน้าแต่ละส่วนของระบบ (Auth, Dashboard, Tasks, Categories)
- `src/components` คอมโพเนนต์ UI และ layout ที่ใช้ซ้ำ
- `src/services` เรียก API
- `src/store` global state (auth)
- `src/types` type/interface กลาง
- `src/utils` constants และ helper functions

## การตั้งค่าและรันโปรเจกต์

### 1) เตรียมเครื่องมือ

- Node.js 20+ (แนะนำ LTS)
- npm

### 2) ติดตั้ง dependencies

```bash
npm install
```

### 3) ตั้งค่า environment variables

สร้างไฟล์ `.env` (หรือคัดลอกจาก `.env.example`)

```bash
cp .env.example .env
```

ค่าเริ่มต้น:

```env
VITE_API_URL=
```

ถ้าใช้ backend ในเครื่องตัวเอง ให้แก้เป็น URL ของ API เช่น:

```env
VITE_API_URL=http://localhost:8000/api
```

### 4) รันโหมดพัฒนา

```bash
npm run dev
```

เปิดใช้งานที่:

- [http://localhost:5173](http://localhost:5173)

## คำสั่งที่ใช้บ่อย

- `npm run dev` รันโหมดพัฒนา
- `npm run build` build production
- `npm run preview` preview ไฟล์ build
- `npm run lint` ตรวจ lint

## Build สำหรับ Production

```bash
npm run build
npm run preview
```

ผลลัพธ์ไฟล์ build จะอยู่ในโฟลเดอร์ `dist/`
