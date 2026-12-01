import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' -> aplikacija deluje iz katerekoli podmape (GitHub Pages, Netlify, ...)
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5180 },
  test: { environment: 'node' },
} as any);
