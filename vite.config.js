import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'fs';

// MindAR needs to access the camera, which requires a secure context.
// localhost is treated as secure, but to test on a phone over the LAN you
// need HTTPS. Set HTTPS=1 and provide cert/key, or just use localhost.
const https =
  process.env.HTTPS === '1'
    ? {
        key: readFileSync('./certs/key.pem'),
        cert: readFileSync('./certs/cert.pem'),
      }
    : false;

export default defineConfig({
  // GitHub Pages serves this project from https://<user>.github.io/Ar_poc/,
  // so assets must be referenced under that sub-path in production.
  base: process.env.GITHUB_PAGES === '1' ? '/Ar_poc/' : '/',
  plugins: [react()],
  server: {
    host: true,
    https,
  },
  // mind-ar's prod bundle is large; don't let Vite try to pre-bundle it oddly.
  optimizeDeps: {
    exclude: ['mind-ar'],
  },
});
