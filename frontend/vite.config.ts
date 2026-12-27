import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { paginasCompartilhadas } from './paginasCompartilhadas'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), paginasCompartilhadas()],
  server: {
    // Listen on the LAN so other devices can open the dev server.
    host: true,
    // Same shape as production (vercel.json): /api/* goes to the backend without the prefix.
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
