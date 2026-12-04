import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativo: funciona tanto em GitHub Pages (subpasta /<repo>/) quanto localmente,
// já que o roteamento da SPA usa HashRouter (não depende do base path para navegação).
export default defineConfig({
  base: "./",
  plugins: [react()],
})
