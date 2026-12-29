import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // During development React runs on 5173 and the API on 4000. Vite forwards
    // /api calls, so the browser sees one origin and CORS never comes up.
    proxy: { '/api': 'http://localhost:4000' },
  },
});
