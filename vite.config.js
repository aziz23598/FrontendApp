import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'


export default defineConfig({
  base: '/FrontendApp/',
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'https://crudcrud.com/api/e58bfb8060eb4d94a26f85f72f623a72',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
