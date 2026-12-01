import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const proxy = {
  "/health": { target: "http://127.0.0.1:3000", changeOrigin: true },
  "/api": { target: "http://127.0.0.1:3000", changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy,
  },
  preview: { host: "127.0.0.1", proxy },
});
