
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/ffi_spin/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})
