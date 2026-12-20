import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base + hash routes: the build works under any path, and refresh never 404s.
export default defineConfig({
  base: './',
  plugins: [react()],
});
