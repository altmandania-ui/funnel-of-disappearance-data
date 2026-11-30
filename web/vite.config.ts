import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

/**
 * Two builds:
 *  - default: served by the data server under /story/ and reads the live API (see src/server.ts)
 *  - `--mode pages`: a static copy for GitHub Pages. It has no server behind it, so it reads a
 *    snapshot of the API (web/public/data, written by scripts/build-pages.sh) and uses the
 *    open-licence fonts instead of the licensed ones.
 * In development, `npm run web:dev` proxies /api to the data server on :3000.
 */
export default defineConfig(({ mode }) => {
  const pages = mode === "pages";
  return {
    base: pages ? "/funnel-of-disappearance-data/" : "/story/",
    define: { __STATIC_DATA__: JSON.stringify(pages) },
    resolve: pages
      ? { alias: [{ find: /^\.\/styles\/fonts\.css$/, replacement: fileURLToPath(new URL("./src/styles/fonts.open.css", import.meta.url)) }] }
      : {},
    build: { outDir: pages ? "dist-pages" : "dist", emptyOutDir: true, target: "es2022" },
    server: { proxy: { "/api": process.env.API_ORIGIN ?? "http://localhost:3000" } },
  };
});
