import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

const projectRoot = process.cwd();
const certPath = path.join(projectRoot, 'certs', 'server.crt');
const keyPath = path.join(projectRoot, 'certs', 'server.key');
const useHttps = fs.existsSync(certPath) && fs.existsSync(keyPath);

export default defineConfig({
  root: './client', // Set root to client directory
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // Expose to network
    https: useHttps
      ? {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        }
      : false,
    proxy: {
      '/api': {
        target: useHttps ? 'https://localhost:3000' : 'http://localhost:3000',
        changeOrigin: true,
        secure: false, // Allow self-signed certificates
      },
      '/socket.io': {
        target: useHttps ? 'https://localhost:3000' : 'http://localhost:3000',
        ws: true,
        secure: false, // Allow self-signed certificates
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './client/src'),
    },
  },
});

