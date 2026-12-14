import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base path for GitHub Pages.
// Default './' works for project pages (https://<user>.github.io/<repo>/)
// and for opening dist/index.html from any sub-path.
// Override with VITE_BASE=/My-profile/ if you need absolute asset URLs.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || './',
});
