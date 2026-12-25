import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // landing-page/ is a separate app with its own index.html and dependencies: keep the hub's
  // dependency scan and file watcher out of it.
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    watch: {
      ignored: ['**/landing-page/**'],
    },
    // Lets the dev server accept requests coming through a Cloudflare quick
    // tunnel, whose hostname is a random *.trycloudflare.com subdomain each
    // time it's started - Vite blocks unrecognized Host headers by default.
   allowedHosts: ['trackmarg.in', 'www.trackmarg.in'],
  },
})
