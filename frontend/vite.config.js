import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const BACKEND_TARGET = 'http://127.0.0.1:5001';

function handleProxyError(_err, _req, res) {
  if (res && !res.headersSent) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        success: false,
        message: 'Backend server unavailable. Please ensure backend is running on port 5001.',
      })
    );
  }
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api/events/stream': {
        target: BACKEND_TARGET,
        changeOrigin: true,
        timeout: 0,
        proxyTimeout: 0,
        configure: (proxy) => {
          proxy.on('error', handleProxyError);
        },
      },
      '/api': {
        target: BACKEND_TARGET,
        changeOrigin: true,
        timeout: 15000,
        proxyTimeout: 15000,
        configure: (proxy) => {
          proxy.on('error', handleProxyError);
        },
      },
      '/uploads': { target: BACKEND_TARGET, changeOrigin: true },
      '/sitemap.xml': { target: BACKEND_TARGET, changeOrigin: true },
      '/robots.txt': { target: BACKEND_TARGET, changeOrigin: true },
    },
  },
});
