import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'classic/index.html',
        'studio/index.html',
        'v3/index.html',
        'v4/index.html',
        'v5/index.html',
        'v6/index.html',
        'projects/testops/index.html',
      ],
    },
  },
  plugins: [
    react(),
    {
      name: 'portfolio-legacy-links',
      transformIndexHtml: {
        order: 'pre',
        handler(html, ctx) {
          if (!/^\/(classic|studio|v[3-6])\/(index\.html)?$/.test(ctx.path)) return html
          return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AleamZ</title><script>location.replace('/'+location.search+location.hash)</script></head><body><a href="/">AleamZ</a></body></html>`
        },
      },
    },
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    exclude: [...configDefaults.exclude, '**/.worktrees/**'],
  },
})
