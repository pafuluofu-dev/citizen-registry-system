import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const [repositoryOwner, repositoryName] = (
  process.env.GITHUB_REPOSITORY ?? ''
).split('/')
const isUserSite =
  repositoryName?.toLowerCase() ===
  `${repositoryOwner}.github.io`.toLowerCase()
const base =
  process.env.GITHUB_ACTIONS === 'true' && repositoryName && !isUserSite
    ? `/${repositoryName}/`
    : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
})
