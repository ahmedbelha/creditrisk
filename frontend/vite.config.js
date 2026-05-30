import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backendTarget = process.env.VITE_BACKEND_URL || "http://localhost:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: "localhost",
    proxy: {
      "/api": {
        target: backendTarget,
        changeOrigin: true,
        secure: false
      },
      "/vehicles": {
        target: backendTarget,
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: "../src/main/resources/static",
    emptyOutDir: true
  },
  base: "/"
});
