import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import tailwindcss from '@tailwindcss/vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    basicSsl(),
    tailwindcss(),
    nodePolyfills({
      // Inject Buffer, process, and global as globals in both dev and build
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
      // Polyfill all Node modules the Turbo SDK pulls in
      protocolImports: true,
    }),
  ],
  server: {
    host: true,
  },
  // Force Vite to pre-bundle the web-specific turbo-sdk entry with polyfills
  optimizeDeps: {
    include: ['@ardrive/turbo-sdk/web'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
})
