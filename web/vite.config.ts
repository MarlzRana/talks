import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// YouTube's public list of the songs in a playlist, which browsers can't read directly
const proxy = {
  '/youtube-playlist/': {
    target: 'https://www.youtube.com',
    changeOrigin: true,
    rewrite: (url: string) => url.replace('/youtube-playlist/', '/feeds/videos.xml?playlist_id='),
  },
}

export default defineConfig({
  plugins: [
    {
      name: 'spa-fallback',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (
            req.url &&
            req.url.startsWith('/talks') &&
            !req.url.includes('.') &&
            req.headers.accept?.includes('text/html')
          ) {
            req.url = '/index.html'
          }
          next()
        })
      },
    },
    react(),
  ],
  preview: { proxy },
  server: {
    proxy,
    hmr: {
      host: 'talks.localhost',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@talks': path.resolve(__dirname, 'talks'),
    },
  },
})
