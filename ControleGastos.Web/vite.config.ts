import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuração do Vite com correção para evitar o erro EBUSY com o Visual Studio
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true,
      ignored: ['**/.vs/**', '**/node_modules/**']
    }
  }
})
