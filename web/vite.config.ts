import { defineConfig } from "vite";

// The built site is served by the data server under /story/ (see src/server.ts).
// In development, `npm run web:dev` proxies /api to the data server on :3000.
export default defineConfig({
  base: "/story/",
  build: { outDir: "dist", emptyOutDir: true, target: "es2022" },
  server: { proxy: { "/api": process.env.API_ORIGIN ?? "http://localhost:3000" } },
});
