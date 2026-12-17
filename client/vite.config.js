
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const wasmRollup = fileURLToPath(
  new URL('./node_modules/@rollup/wasm-node/dist/rollup.js', import.meta.url)
);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      rollup: wasmRollup,
    },
  },
  server: {
    port: 5173,
  },
});
