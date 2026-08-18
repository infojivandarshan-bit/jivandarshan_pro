import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',        // ✅ allow external hosts
    port: 4405,     // ❗ fail if port is busy
    strictPort: false,
    allowedHosts: [
      'jivandarshan.life',
      'www.jivandarshan.life',
      'localhost',
    ],
    proxy: {
      '/api': {
        target: 'https://jivandarshan.life',
        changeOrigin: true,
        secure: true,
      }
    }
  }
})
