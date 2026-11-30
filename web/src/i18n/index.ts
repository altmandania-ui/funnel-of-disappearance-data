import { en } from "./en";
import { he } from "./he";
import type { Dictionary, Lang } from "./types";

const DICTIONARIES: Record<Lang, Dictionary> = { he, en };
const STORAGE_KEY = "story-lang";

/** ?lang= wins, then the last choice on this machine, then Hebrew. */
export function initialLang(): Lang {
  const wanted = new URLSearchParams(location.search).get("lang") ?? localStorage.getItem(STORAGE_KEY);
  return wanted === "en" ? "en" : "he";
}

export function dictionary(lang: Lang): Dictionary {
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = DICTIONARIES[lang].dir;
  return DICTIONARIES[lang];
}
