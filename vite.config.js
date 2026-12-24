import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ["framer-motion"],
          kinetic: ["@number-flow/react", "lenis"],
          craft: ["d3-delaunay", "zzfx", "tinymusic"],
          zdog: ["zdog"],
        },
      },
    },
  },
});
