import { existsSync, readFileSync } from "node:fs";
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
/**
 * The testimonies the after-film app shows, taken from data/survivors.json when the site is built.
 * The consent rule is applied here, before anything reaches the browser: only entries a person
 * approved (needs_review: false) that are confirmed public (verified_public: true), only those
 * paired with a line from the film, and never the internal review_notes.
 */
const VOICE_ORDER = ["lydia-catina-amaya", "ima-matul", "angela-guanzon", "judith-dulaz", "fainess-lipenga", "evelyn-chumbow"];
const VOICE_FIELDS = ["id", "name", "one_line_he", "quote_en", "quote_he", "quote_he_note", "film_line_he", "source_title", "source_url", "source_publisher", "source_date", "origin_country", "held_in"];
function voices() {
  const id = "virtual:voices";
  const file = fileURLToPath(new URL("../data/survivors.json", import.meta.url));
  return {
    name: "voices",
    resolveId: (source: string) => (source === id ? "\0" + id : null),
    load(this: { addWatchFile: (f: string) => void }, resolved: string) {
      if (resolved !== "\0" + id) return null;
      this.addWatchFile(file);
      const all = (JSON.parse(readFileSync(file, "utf8")) as { survivors: Record<string, unknown>[] }).survivors;
      const live = all.filter((s) => s.needs_review === false && s.verified_public === true && typeof s.film_line_he === "string");
      const picked = VOICE_ORDER.map((key) => live.find((s) => s.id === key)).filter((s) => s !== undefined)
        .map((s) => Object.fromEntries(VOICE_FIELDS.map((f) => [f, s[f] ?? null])));
      return `export default ${JSON.stringify(picked)};`;
    },
  };
}

export default defineConfig(({ mode }) => {
  const pages = mode === "pages";
  // OPEN_FONTS=1: the server build for the online copy, which must not carry the licensed fonts
  const openFonts = pages || process.env.OPEN_FONTS === "1";
  return {
    base: pages ? "/funnel-of-disappearance-data/" : "/story/",
    plugins: [voices()],
    define: { __STATIC_DATA__: JSON.stringify(pages) },
    resolve: openFonts
      ? { alias: [{ find: /^\.\.?\/styles\/fonts\.css$/, replacement: fileURLToPath(new URL("./src/styles/fonts.open.css", import.meta.url)) }] }
      : {},
    build: {
      outDir: pages ? "dist-pages" : "dist",
      emptyOutDir: true,
      target: "es2022",
      // two pages: the installation, and film.html (one woman's story as a short film, with layers)
      // phone.html, control.html and screen.html belong to the live screening (src/screening on the server); they need
      // the server's socket, so the static Pages build leaves them out
      // app/index.html is the app viewers keep after the film (testimonies, their choices, HelpHub): static, in both builds
      rollupOptions: { input: Object.fromEntries((pages ? ["index", "film", "tags", "testimonies", "app/index", "watch", "guide", "sea"] : ["index", "film", "tags", "phone", "control", "screen", "city", "thousand", "scale", "sea", "testimonies", "app/index"]).filter((name) => existsSync(fileURLToPath(new URL(`./${name}.html`, import.meta.url)))).map((name) => [name === "index" ? "main" : name.replace("/index", ""), fileURLToPath(new URL(`./${name}.html`, import.meta.url))])) },
    },
    server: { proxy: { "/api": process.env.API_ORIGIN ?? "http://localhost:3000", "/ws": { target: process.env.API_ORIGIN ?? "http://localhost:3000", ws: true } } },
  };
});
