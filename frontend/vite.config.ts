import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Адрес разрешён в Supabase Auth и CORS, поэтому порт не должен меняться сам.
    port: 5173,
    strictPort: true,
  },
})
