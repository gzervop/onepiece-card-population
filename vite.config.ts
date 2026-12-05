import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { cardPages } from './scripts/card-pages.ts'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), cardPages()],
})
