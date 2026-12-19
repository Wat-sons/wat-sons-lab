import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local dev/e2e stays at the root. The GitHub Pages workflow sets
// VITE_BASE_PATH=/wat-sons-lab/ so every asset and route lives under the project site.
export default defineConfig(() => {
  const base = process.env.VITE_BASE_PATH || '/';
  return {
    base,
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: 4321,
      strictPort: true,
    },
    preview: {
      host: '127.0.0.1',
      port: 4321,
      strictPort: true,
    },
  };
});
