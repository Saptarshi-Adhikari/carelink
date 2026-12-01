import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0", port: 3000, strictPort: true, allowedHosts: [".sg1.manus.computer"] },
  preview: { host: "0.0.0.0", port: 3000, strictPort: true, allowedHosts: [".sg1.manus.computer"] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/three-stdlib/")) return "three-stdlib";
          if (id.includes("/node_modules/three/")) return "three-core";
          if (id.includes("/node_modules/@react-three/drei/")) return "r3f-drei";
          if (id.includes("/node_modules/@react-three/fiber/")) return "r3f-fiber";
          if (id.includes("/node_modules/react/") || id.includes("/node_modules/react-dom/") || id.includes("/node_modules/scheduler/")) return "react-vendor";
        },
      },
    },
  },
});
