import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  plugins: [svelte()],
  build: { outDir: "../../public", emptyOutDir: false, sourcemap: true, assetsDir: "site-assets" },
  server: { port: 5175, proxy: { "/api": "http://127.0.0.1:3000", "/healthz": "http://127.0.0.1:3000" } },
});
