import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { env } from 'node:process'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: env.GITHUB_ACTIONS === 'true' ? '/Suitmedia_Test/' : '/',
  server: {
    proxy: {
      '/api': {
        target: 'https://suitmedia-backend.suitdev.com',
        changeOrigin: true,
        secure: true,
        headers: {
          Accept: 'application/json',
        },
      },
    },
  },
})
