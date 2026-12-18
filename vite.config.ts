import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const hasFigurineGlb = existsSync(resolve(__dirname, 'public/models/figurine.glb'));
const hasHelmetGlb = existsSync(resolve(__dirname, 'public/models/helmet.glb'));

export default defineConfig({
  plugins: [react()],
  define: {
    __HAS_FIGURINE_GLB__: JSON.stringify(hasFigurineGlb),
    __HAS_HELMET_GLB__: JSON.stringify(hasHelmetGlb),
  },
});
