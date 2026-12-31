import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// ElsaNgoc.github.io is a user site, so it is served from the domain root.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
})
