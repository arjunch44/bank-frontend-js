import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// NOTE: For a bank UI, keep build output deterministic and simple.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true
  },
  preview: {
    port: 4173,
    strictPort: true
  }
});

