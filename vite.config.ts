import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  build: { rollupOptions: { input: ['index.html', 'classic/index.html', 'studio/index.html', 'v3/index.html', 'v4/index.html', 'v5/index.html', 'projects/testops/index.html'] } },
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    exclude: [...configDefaults.exclude, '**/.worktrees/**'],
  },
})
