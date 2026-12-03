import { escapeHtml } from "./dom";

/**
 * The phone's language. The viewer picks it on the first card; the choice lives in this tab only
 * (like the seat) and is never sent anywhere. Hebrew is the source: every
 * screen is written in Hebrew, and `tr` swaps in the English from one list of phrases just before
 * the screen is drawn. A phrase missing from the list simply stays in Hebrew.
 */
export type Lang = "he" | "en";
const KEY = "404.lang";

function read(): Lang {
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "en" || asked === "he") return asked;
  try { return (sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY)) === "en" ? "en" : "he"; } catch { return "he"; }
}

export const lang: Lang = read();
export const dir = lang === "en" ? "ltr" : "rtl";
document.documentElement.lang = lang;
document.documentElement.dir = dir;

let keep = false;
/** The after-film app calls this: there the choice is kept on the phone, so it opens the same way next time. */
export function rememberLang() {
  keep = true;
  try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
}

/** Switching language reloads the page: the seat is kept, and the room sends its state again. */
export function setLang(next: Lang) {
  if (next === lang) return;
  try { sessionStorage.setItem(KEY, next); if (keep) localStorage.setItem(KEY, next); } catch { /* private mode: the choice lasts for this visit only */ }
  const url = new URL(location.href);
  url.searchParams.set("lang", next);
  location.replace(url);
}

let pairs: [string, string][] = [];
let whole: Record<string, string> = {};
/** Give the list of phrases once, at start. Longer phrases are replaced first. */
export function useEnglish(phrases: Record<string, string>) {
  whole = phrases;
  const all = new Map<string, string>();
  for (const [he, en] of Object.entries(phrases)) {
    all.set(he, en);
    all.set(escapeHtml(he), escapeHtml(en)); // text that went through escapeHtml on its way into the markup
  }
  pairs = [...all].sort((a, b) => b[0].length - a[0].length);
}

/** A drawn screen, in the viewer's language. */
export function tr(html: string): string {
  if (lang !== "en") return html;
  let out = html;
  for (const [he, en] of pairs) if (out.includes(he)) out = out.split(he).join(en);
  return out;
}

/** One whole text in the viewer's language: used for words about real people, which must never be patched phrase by phrase. */
export const exact = (he: string): string => (lang === "en" ? whole[he] ?? he : he);
