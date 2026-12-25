import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

declare const process: { env: Record<string, string | undefined> }

function resolveBasePath(): string {
  if (process.env.VITE_BASE_PATH) {
    return process.env.VITE_BASE_PATH
  }
  const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
  if (repo) {
    return repo.endsWith('.github.io') ? '/' : `/${repo}/`
  }
  return './'
}

export default defineConfig({
  base: resolveBasePath(),
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    assetsInlineLimit: 4096,
  },
})
