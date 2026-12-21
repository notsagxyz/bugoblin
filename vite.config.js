import { defineConfig } from "vite";
export default defineConfig({
  root: "site",
  base: "./", // for GitHub Pages
  build: { outDir: "../dist", emptyOutDir: true, target: "esnext", chunkSizeWarningLimit: 800 },
  server: { fs: { allow: [".."] } }
});
