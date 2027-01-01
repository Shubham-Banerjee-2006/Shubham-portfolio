import { defineConfig } from "vite";
// three and matter-js are loaded with dynamic import(), so the bundler already splits them into their own lazy chunks.
export default defineConfig({
  server: { port: 5173, proxy: { "/api": "http://localhost:8787" } },
  preview: { port: 4173, proxy: { "/api": "http://localhost:8787" } },
  build: { target: "es2020", chunkSizeWarningLimit: 800 },
});
