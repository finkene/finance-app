import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Proxy API calls to the Yahoo Finance backend (npm run dev:server) when VITE_DATA_SOURCE=http.
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
