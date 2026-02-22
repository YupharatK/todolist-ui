import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React core — โหลดทุกหน้า แยกไว้ cache ได้นาน
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // UI utilities
          'vendor-ui': ['lucide-react', 'date-fns'],
          // State & HTTP
          'vendor-libs': ['axios', 'zustand'],
        },
      },
    },
  },
})
