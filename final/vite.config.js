import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    // db.json sits inside the project, so every write json-server makes
    // looks like a source change and Vite reloads the page. That reload
    // wipes the Redux store (and the DevTools history) and refetches the list.
    watch: {
      ignored: ['**/db.json'],
    },
  },
})
