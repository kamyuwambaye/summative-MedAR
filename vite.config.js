import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base: './' + single-file inlining lets the production build (dist/index.html)
// run by simply double-clicking it — no server or internet needed.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  server: { port: 5173, open: false },
})
