import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const SERVER_PORT = parseInt(process.env.VITE_BACKEND_PORT ?? '5175', 10);

export default defineConfig({
  root: 'src-frontend',
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: `http://localhost:${SERVER_PORT}`,
        changeOrigin: true
      }
    }
  },
  preview: {
    port: 4173,
    host: '0.0.0.0'
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true
  }
});

