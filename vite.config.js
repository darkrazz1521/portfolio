import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (norm.includes('/node_modules/three/')) return 'vendor-three';
          if (norm.includes('/node_modules/gsap/')) return 'vendor-gsap';
          if (norm.includes('/node_modules/@vercel/analytics/')) return 'vendor-analytics';
        },
      },
    },
  },
});
