// Configuração do Vite (servidor de desenvolvimento e build): só ativa o plugin do React.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
