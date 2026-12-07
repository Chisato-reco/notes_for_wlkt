import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative base works both locally and on GitHub Pages (e.g. /notes_for_wlkt/)
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
