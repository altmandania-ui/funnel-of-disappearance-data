import "../styles/fonts.css";
import "../screening/card.css";
import "./guide.css";

import { drawPens, penCircle } from "../screening/pen";
import { person } from "../testimonies/ink";
import { byId } from "../ui/dom";
import { lang, rememberLang, setLang, type Lang } from "../ui/lang";
import { PARTS, partUrl } from "../ui/parts";

/**
 * The front page of the public site, as a hand-drawn map on the project's paper. The three parts
 * are three ink drawings in an open field; one dashed line walks between them in the recommended
 * order, and each can be entered directly. Around them stand a few brushed people, the same figures
 * the testimonies page counts with, and one of them is only an outline: the one who is not found.
 * Everything is drawn here in code; nothing on this page is a figure or a claim.
 */
rememberLang();
const t = (he: string, en: string) => (lang === "en" ? en : he);

function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
type Pt = [number, number];
/** A line through the points as a hand would draw it: a little off at every step, never quite straight. */
function hand(pts: Pt[], seed: number, shake = 1.1, close = false): string {
  const r = random(seed * 9973 + 5);
  const all: Pt[] = [];
  const src = close ? [...pts, pts[0]!] : pts;
  for (let i = 0; i < src.length - 1; i++) {
    const [ax, ay] = src[i]!, [bx, by] = src[i + 1]!;
    const steps = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 14));
    for (let k = 0; k < steps; k++) all.push([ax + ((bx - ax) * k) / steps + (r() - 0.5) * 2 * shake, ay + ((by - ay) * k) / steps + (r() - 0.5) * 2 * shake]);
  }
  const last = src[src.length - 1]!;
  all.push(close ? [last[0] + (r() - 0.5) * 3, last[1] + (r() - 0.5) * 3] : last);
  let d = `M${all[0]![0].toFixed(1)} ${all[0]![1].toFixed(1)}`;
  for (let i = 1; i < all.length - 1; i++) {
    const [x, y] = all[i]!, [nx, ny] = all[i + 1]!;
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const end = all[all.length - 1]!;
  return `${d} L${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
}
/** points along a curve from a to b that bends through c */
function bend(a: Pt, c: Pt, b: Pt, n = 16): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => { const k = i / n, u = 1 - k; return [u * u * a[0] + 2 * u * k * c[0] + k * k * b[0], u * u * a[1] + 2 * u * k * c[1] + k * k * b[1]] as Pt; });
}
const line = (d: string, cls = "") => `<path class="g-line ${cls}" d="${d}"/>`;

// ---- the three drawings, each in a box 120 wide and 100 tall
const DOODLE: Record<string, () => string> = {
  // a screen with a play mark, and under it four short strokes: the four times the film stops
  film: () => line(hand([[12, 16], [108, 13], [110, 72], [10, 75]], 1, 1.2, true))
    + line(hand([[50, 31], [76, 44], [51, 58]], 2, 0.8, true))
    + [0, 1, 2, 3].map((i) => line(hand([[36 + i * 16, 85], [35 + i * 16, 96]], 10 + i, 0.6))).join(""),
  // a sheet of paper with a few written lines, opened by a quotation mark
  testimonies: () => line(hand([[26, 8], [98, 12], [94, 94], [20, 90]], 3, 1.2, true))
    + line(hand([[36, 24], [34, 33]], 4, 0.5)) + line(hand([[43, 24], [41, 33]], 5, 0.5))
    + [0, 1, 2, 3].map((i) => line(hand([[36 - i * 0.6, 46 + i * 11], [(i === 3 ? 62 : 84) - i * 0.6, 47 + i * 11]], 20 + i, 1))).join(""),
  // rows of dots, every one a person, and one place left empty
  art: () => {
    const r = random(77);
    let out = "";
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
      const cx = 18 + x * 14 + (r() - 0.5) * 3, cy = 16 + y * 16 + (r() - 0.5) * 3;
      out += x === 4 && y === 2 ? `<circle class="g-line g-line--gap" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.6"/>` : `<circle class="g-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(2.6 + r() * 1.1).toFixed(1)}"/>`;
    }
    return out;
  },
};

const TEXT: Record<string, { what: [string, string]; facts: [string, string] }> = {
  film: { what: ["סרט קצר שנעצר ארבע פעמים. בכל פעם אתם מחליטים מה היא עושה.", "A short film that stops four times. Each time, you decide what she does."], facts: ["כ־8 דקות, בעברית, עם קול", "About 8 minutes, in Hebrew, with sound"] },
  testimonies: { what: ["האנשים האמיתיים שמאחורי המשפטים בסרט, במילים שלהם. והמספרים, עם המקורות.", "The real people behind the lines in the film, in their own words. And the numbers, with their sources."], facts: ["קריאה, בקצב שלכם", "Reading, at your own pace"] },
  art: { what: ["מיצב נתונים חי: המספרים הופכים לתמונה ולצליל.", "A live data installation: the numbers become image and sound."], facts: ["קול חזק והבהובים", "Loud sound and flicker"] },
};

// ---- the map, in a field 1200 wide and 600 tall (drawn for left-to-right; mirrored for Hebrew).
// The whole page is one screen: guide.css scales this field to whatever the window is.
const STOPS: Record<string, Pt> = { film: [560, 150], testimonies: [820, 300], art: [1060, 150] };
const walk = (a: Pt, c: Pt, b: Pt, seed: number) => {
  const pts = bend(a, c, b);
  const [px, py] = pts[pts.length - 3]!, [ex, ey] = b;
  const ang = Math.atan2(ey - py, ex - px), tip = (da: number): Pt => [ex - Math.cos(ang + da) * 16, ey - Math.sin(ang + da) * 16];
  return line(hand(pts, seed, 1.6), "g-line--walk") + line(hand([tip(0.5), b, tip(-0.5)], seed + 50, 0.6), "g-line--tip");
};
const PEOPLE: [number, number, number][] = [[110, 40, 0.6], [300, 70, 0.48], [70, 500, 0.55], [240, 520, 0.62], [400, 505, 0.46], [520, 440, 0.5], [640, 500, 0.6], [1010, 470, 0.52], [1150, 420, 0.6], [1120, 520, 0.45], [920, 28, 0.42]];
const MISSING: [number, number, number] = [770, 34, 0.74];
/** the one who is not found: the same size as the others, and only an outline */
const gone = (x: number, y: number, k: number) => {
  const at = (pts: Pt[]): Pt[] => pts.map(([px, py]) => [x + px * k, y + py * k]);
  const head = Array.from({ length: 12 }, (_, i): Pt => [20 + Math.cos((i / 12) * Math.PI * 2) * 6.5, 9 + Math.sin((i / 12) * Math.PI * 2) * 7]);
  return `<path class="g-missing" d="${hand(at(head), 41, 0.25, true)}"/><path class="g-missing" d="${hand(at([[9, 25], [20, 20], [31, 25], [29, 56], [28, 88], [22, 88], [20, 62], [18, 88], [12, 88], [11, 56]]), 42, 0.3, true)}"/>`;
};
const field = `<svg class="g-ink" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>${[1, 2, 3].map((i) => `<filter id="boil${i}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${i * 7}"/><feDisplacementMap in="SourceGraphic" scale="${i === 1 ? 2.2 : 3.4}"/></filter>`).join("")}
    <mask id="reveal"><path class="g-reveal" pathLength="1" d="M392 196 Q410 96 492 140 L626 146 Q770 150 812 236 L872 258 Q900 150 992 148" /></mask></defs>
  <g class="g-people" filter="url(#boil1)">${PEOPLE.map(([x, y, k], i) => `<path d="${person(31 + i * 5, x, y, k)}"/>`).join("")}
    ${gone(...MISSING)}</g>
  <g mask="url(#reveal)" filter="url(#boil1)">
    ${walk([392, 196], [410, 96], [492, 140], 1)}${walk([626, 146], [770, 150], [812, 236], 2)}${walk([872, 258], [900, 150], [992, 148], 3)}</g>
</svg>`;

const stop = (p: (typeof PARTS)[number], i: number) => `<a class="g-stop g-stop--${p.id}" href="${partUrl(p.id, lang)}" style="--x:${(STOPS[p.id]![0] / 16).toFixed(3)}rem;--y:${(STOPS[p.id]![1] / 16).toFixed(3)}rem">
    <span class="g-stop__draw"><svg class="g-doodle" viewBox="0 0 120 100" aria-hidden="true">${DOODLE[p.id]!()}</svg><span class="g-stop__pen" data-seed="${i + 3}"></span></span>
    <span class="g-stop__n">${p.n}</span>
    <span class="g-stop__name">${t(p.he, p.en)}</span>
    <span class="g-stop__what">${t(...TEXT[p.id]!.what)}</span>
    <span class="g-stop__facts">${t(...TEXT[p.id]!.facts)}</span>
  </a>`;

byId("app").innerHTML = `
  <header class="g-top">
    <p class="g-brand">404</p>
    <p class="g-langs">${(["he", "en"] as Lang[]).map((l) => `<button data-lang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}>${l === "he" ? "עברית" : "English"}</button>`).join("")}</p>
  </header>
  <div class="g-map">
    ${field}
    <div class="g-say">
      <h1 class="g-title">${t("אדם לא נמצא", "Human Not Found")}</h1>
      <p class="g-lead">${t("עבודה על סחר בבני אדם, בשלושה חלקים. הקו מסמן את הסדר המומלץ, אבל אפשר להתחיל מכל מקום.", "A work about human trafficking, in three parts. The line marks the recommended order, but you can start anywhere.")}</p>
      <p class="g-hint">${t("מומלץ להתחיל בסרט", "Best to start with the film")}</p>
    </div>
    <span class="g-404" style="--x:${((MISSING[0] + 48) / 16).toFixed(2)}rem;--y:${((MISSING[1] + 14) / 16).toFixed(2)}rem">404</span>
    ${PARTS.map(stop).join("")}
  </div>
  <p class="g-note">${t("העבודה עוסקת בסחר בבני אדם ובעבדות מודרנית. אין בה תמונות קשות.", "The work deals with human trafficking and modern slavery. It contains no graphic images.")}</p>`;

for (const el of document.querySelectorAll<HTMLButtonElement>("[data-lang]")) el.addEventListener("click", () => setLang(el.dataset.lang as Lang));
// the pen circles the drawing under the pointer, or the one the keyboard is on
for (const el of document.querySelectorAll<HTMLElement>(".g-stop")) {
  const pen = el.querySelector<HTMLElement>(".g-stop__pen")!;
  const on = () => { if (pen.childElementCount) return; pen.innerHTML = penCircle(Number(pen.dataset.seed), { draw: true }); drawPens(pen); };
  const off = () => { pen.innerHTML = ""; };
  el.addEventListener("pointerenter", on);
  el.addEventListener("focus", on);
  el.addEventListener("pointerleave", off);
  el.addEventListener("blur", off);
}
