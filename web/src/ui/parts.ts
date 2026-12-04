import "./parts.css";

/**
 * The public site has three parts, in a recommended order: the film, the testimonies and data, and
 * the data piece. The guide (the site's front page) explains the order; every part carries a way to
 * the others. This only exists on the public site: at a screening the room moves together.
 */
declare const __STATIC_DATA__: boolean;
export const PUBLIC: boolean = __STATIC_DATA__;
export type Part = "guide" | "film" | "testimonies" | "art" | "animals";
type L = "he" | "en";
const BASE = import.meta.env.BASE_URL;

export const PARTS: { id: Exclude<Part, "guide">; n: string; he: string; en: string; file: string }[] = [
  { id: "film", n: "1", he: "הסרט", en: "The film", file: "watch.html" },
  { id: "testimonies", n: "2", he: "העדויות והנתונים", en: "Testimonies & data", file: "testimonies.html" },
  { id: "art", n: "3", he: "היצירה", en: "The data piece", file: "art.html" },
];
/** A fourth page, after the three: the crowd (it began as a plate of animals, hence the id). It is in the lists of links; the guide's map still draws the three. */
const ANIMALS = { n: "4", he: "הקהל", en: "The crowd", file: "sea.html" };
export const partUrl = (id: Part, lang?: L) => `${BASE}${id === "guide" ? "" : id === "animals" ? ANIMALS.file : PARTS.find((p) => p.id === id)!.file}${lang ? `?lang=${lang}` : ""}`;

/** A row of links for a page on paper (the guide's own colours): the guide, then the three parts, the current one marked. */
export function partsLinks(current: Part, lang: L): string {
  const item = (id: Part, text: string) => `<a class="p-links__a" href="${partUrl(id, lang)}"${id === current ? ' aria-current="page"' : ""}>${text}</a>`;
  return `<nav class="p-links" aria-label="${lang === "en" ? "Parts of the site" : "חלקי האתר"}">
    ${item("guide", `404 · ${lang === "en" ? "Guide" : "מדריך"}`)}
    ${PARTS.map((p) => item(p.id, `<b>${p.n}</b> ${lang === "en" ? p.en : p.he}`)).join("")}${item("animals", `<b>${ANIMALS.n}</b> ${lang === "en" ? ANIMALS.en : ANIMALS.he}`)}</nav>`;
}

/**
 * A small "404" button that opens the same list, for the two full-screen parts (the film and the
 * data piece). Both languages are written out, so it does not depend on the page's own language.
 */
export function mountPartsMenu(current: Part, host: HTMLElement = document.body, extra = ""): HTMLElement {
  const el = document.createElement("details");
  el.className = `p-menu ${extra}`.trim();
  const item = (id: Part, n: string, he: string, en: string) => `<a href="${partUrl(id)}"${id === current ? ' aria-current="page"' : ""}><b>${n}</b><span lang="he" dir="rtl">${he}</span><span lang="en" dir="ltr">${en}</span></a>`;
  el.innerHTML = `<summary aria-label="חלקי האתר · Parts of the site">404 <i aria-hidden="true">☰</i></summary>
    <div class="p-menu__list">${item("guide", "·", "מדריך", "Guide")}${PARTS.map((p) => item(p.id, p.n, p.he, p.en)).join("")}${item("animals", ANIMALS.n, ANIMALS.he, ANIMALS.en)}</div>`;
  host.prepend(el);
  addEventListener("pointerdown", (event) => { if (el.open && !el.contains(event.target as Node)) el.open = false; });
  return el;
}
