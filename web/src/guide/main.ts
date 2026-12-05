import "../styles/fonts.css";
import "../screening/card.css";
import "./guide.css";

import { drawPens, penCircle } from "../screening/pen";
import { person } from "../testimonies/ink";
import { byId } from "../ui/dom";
import { lang, rememberLang, setLang, type Lang } from "../ui/lang";
import { PARTS, partUrl } from "../ui/parts";

/**
 * The front page of the public site, as a hand-drawn map on the project's paper. The four parts
 * are four ink drawings in an open field; one dashed line walks between them in the recommended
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
  // a few people, two of them hanging from strings: the crowd you move with the mouse
  animals: () => {
    let out = "";
    [[6, 30, 0.62], [30, 24, 0.7], [56, 30, 0.62], [80, 26, 0.66], [100, 32, 0.58]].forEach(([x, y, k], i) => { out += `<path class="g-dot" d="${person(60 + i * 7, x!, y!, k!)}"/>`; });
    out += line(hand([[43, 0], [43, 27]], 61, 0.4), "g-line--thin") + line(hand([[93, 0], [93, 29]], 62, 0.4), "g-line--thin");
    return out;
  },
};

const TEXT: Record<string, { what: [string, string]; facts: [string, string] }> = {
  film: { what: ["סרט קצר שנעצר ארבע פעמים. בכל פעם אתם מחליטים מה היא עושה.", "A short film that stops four times. Each time, you decide what she does."], facts: ["כ־8 דקות, בעברית, עם קול", "About 8 minutes, in Hebrew, with sound"] },
  testimonies: { what: ["האנשים האמיתיים שמאחורי המשפטים בסרט, במילים שלהם. והמספרים, עם המקורות.", "The real people behind the lines in the film, in their own words. And the numbers, with their sources."], facts: ["קריאה, בקצב שלכם", "Reading, at your own pace"] },
  art: { what: ["מיצב נתונים חי: המספרים הופכים לתמונה ולצליל.", "A live data installation: the numbers become image and sound."], facts: ["קול חזק והבהובים", "Loud sound and flicker"] },
  animals: { what: ["תשעה ציורים חיים שמזיזים עם העכבר. כל אחד מראה נתונים אחרים.", "Nine living drawings you move with the mouse. Each shows other data."], facts: ["משחק, בלי מילים מיותרות", "To play with, few words"] },
};

// ---- the map, in a field 1200 wide and 600 tall (drawn for left-to-right; mirrored for Hebrew).
// The whole page is one screen: guide.css scales this field to whatever the window is.
const STOPS: Record<string, Pt> = { film: [520, 120], testimonies: [700, 340], art: [880, 120], animals: [1060, 340] };
const walk = (a: Pt, c: Pt, b: Pt, seed: number) => {
  const pts = bend(a, c, b);
  const [px, py] = pts[pts.length - 3]!, [ex, ey] = b;
  const ang = Math.atan2(ey - py, ex - px), tip = (da: number): Pt => [ex - Math.cos(ang + da) * 16, ey - Math.sin(ang + da) * 16];
  return line(hand(pts, seed, 1.6), "g-line--walk") + line(hand([tip(0.5), b, tip(-0.5)], seed + 50, 0.6), "g-line--tip");
};
const PEOPLE: [number, number, number][] = [[110, 40, 0.6], [300, 70, 0.48], [470, 500, 0.5], [560, 470, 0.42], [1160, 40, 0.6], [1170, 180, 0.45], [910, 480, 0.5], [1000, 28, 0.42]];
const MISSING: [number, number, number] = [690, 30, 0.74];
/** the one who is not found: the same size as the others, and only an outline */
const gone = (x: number, y: number, k: number) => {
  const at = (pts: Pt[]): Pt[] => pts.map(([px, py]) => [x + px * k, y + py * k]);
  const head = Array.from({ length: 12 }, (_, i): Pt => [20 + Math.cos((i / 12) * Math.PI * 2) * 6.5, 9 + Math.sin((i / 12) * Math.PI * 2) * 7]);
  return `<path class="g-missing" d="${hand(at(head), 41, 0.25, true)}"/><path class="g-missing" d="${hand(at([[9, 25], [20, 20], [31, 25], [29, 56], [28, 88], [22, 88], [20, 62], [18, 88], [12, 88], [11, 56]]), 42, 0.3, true)}"/>`;
};
const field = `<svg class="g-ink" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>${[1, 2, 3].map((i) => `<filter id="boil${i}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${i * 7}"/><feDisplacementMap in="SourceGraphic" scale="${i === 1 ? 2.2 : 3.4}"/></filter>`).join("")}
    <mask id="reveal"><path class="g-reveal" pathLength="1" d="M392 190 Q410 80 466 110 L566 140 Q640 200 664 300 L746 320 Q800 180 846 140 L924 140 Q1000 200 1024 300" /></mask></defs>
  <g class="g-people" filter="url(#boil1)">${PEOPLE.map(([x, y, k], i) => `<path d="${person(31 + i * 5, x, y, k)}"/>`).join("")}
    ${gone(...MISSING)}</g>
  <g mask="url(#reveal)" filter="url(#boil1)">
    ${walk([392, 190], [410, 80], [466, 110], 1)}${walk([566, 140], [640, 200], [664, 300], 2)}${walk([746, 320], [800, 180], [846, 140], 3)}${walk([924, 140], [1000, 200], [1024, 300], 4)}</g>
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
      <p class="g-lead">${t("עבודה על סחר בבני אדם ועבדות מודרנית: סרט שאתם מכוונים, אפליקציה שהיא לא מה שהיא נראית, העדויות של האנשים האמיתיים, מיצב נתונים, ותשעה ציורים שזזים עם היד. כל מספר עם המקור שלו.", "A work about human trafficking and modern slavery: a film you steer, an app that is not what it seems, the testimonies of the real people, a data installation, and nine drawings that move with your hand. Every number with its source.")}</p>
      <p class="g-count">${[["4", "עצירות בסרט", "stops in the film"], ["6", "סצנות במיצב", "scenes in the installation"], ["9", "ציורים חיים", "living drawings"]].map(([n, he, en]) => `<span><b>${n}</b> ${t(he!, en!)}</span>`).join("")}</p>
      <p class="g-hint">${t("מומלץ להתחיל בסרט", "Best to start with the film")}</p>
    </div>
    <span class="g-404" style="--x:${((MISSING[0] + 48) / 16).toFixed(2)}rem;--y:${((MISSING[1] + 14) / 16).toFixed(2)}rem">404</span>
    ${PARTS.map(stop).join("")}
  </div>
  <p class="g-note">${t("אפשר לצפות לבד, או בכיתה: בהקרנה החיה כל החדר מצביע מהטלפון. העבודה עוסקת בסחר בבני אדם ובעבדות מודרנית; אין בה תמונות קשות.", "Watch alone, or as a class: at the live screening the whole room votes from their phones. The work deals with human trafficking and modern slavery; it contains no graphic images.")}</p>`;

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
