import "../styles/fonts.css";
import "../screening/card.css";
import "./app.css";

import voices, { type Voice } from "virtual:voices";
import { decisionsFrom, problems, type Graph } from "../../../src/screening/graph";
import { DECISIONS, type Choice } from "../../../src/screening/protocol";
import rawGraph from "../film/graph.json";
import funnel from "../../../data/us_funnel.json";
import { ILO_2022 } from "../data/facts";
import { FACTS } from "../helphub/data";
import { mountHelpHub, type HelpHub, type Visit } from "../helphub/app";
import { archiveBody, archiveCount, archiveDrawer, loadArchive, showCountry, wireArchive } from "./archive";
import { roadBody } from "./road";
import { EN } from "../screening/en";
import { drawPens, penCircle } from "../screening/pen";
import { byId, escapeHtml as e } from "../ui/dom";
import { exact, lang, rememberLang, setLang, tr, useEnglish, type Lang } from "../ui/lang";

/**
 * The app the viewer keeps after the film. It opens as HelpHub and behaves like a real delivery
 * app: the viewer can browse it for up to three minutes. Real figures arrive as notifications on
 * the way, and then it stops (at "pay", when the time is up, or at the 404 tab) and the paper card
 * takes over: what the viewer did in there, the real numbers, the real people behind the film's
 * lines, and the viewer's own four choices. It is a static page on the public site, so it works
 * after the screening is over, and offline once it has been opened (sw.js).
 * Nothing leaves the phone: the choices arrive in the address after the #, are kept on this phone
 * only, and can be erased from the choices screen.
 */
useEnglish(EN);
rememberLang();
const app = byId("app");
const hubHost = byId("hub");
let hub: HelpHub | null = null;

const graph = problems(rawGraph).length ? null : (rawGraph as unknown as Graph);
const decisions = decisionsFrom(graph, DECISIONS);

// ---- the viewer's choices: handed over by the phone page at the end of the screening
const CHOICES_KEY = "404.choices";
interface Choices { mine: (Choice | null)[]; room: (Choice | null)[] }
const decode = (code: string | null): (Choice | null)[] => decisions.map((_, i) => (code?.[i] === "0" ? 0 : code?.[i] === "1" ? 1 : null));

function takeChoices() {
  if (!location.hash.startsWith("#c=")) return;
  const got = new URLSearchParams(location.hash.slice(1));
  const choices: Choices = { mine: decode(got.get("c")), room: decode(got.get("r")) };
  try { localStorage.setItem(CHOICES_KEY, JSON.stringify(choices)); } catch { /* private mode: nothing is kept */ }
  history.replaceState(null, "", location.pathname + location.search + "#/");
}
function readChoices(): Choices | null {
  try {
    const got = JSON.parse(localStorage.getItem(CHOICES_KEY) ?? "null") as Choices | null;
    return got && Array.isArray(got.mine) && Array.isArray(got.room) ? got : null;
  } catch { return null; }
}

// Words by or about real people are set aside while the rest of the card is translated, and put
// back untouched: the phrase list must never rewrite part of someone's sentence.
let held: string[] = [];
const hold = (text: string | null | undefined) => `\u0000${held.push(e(text ?? "")) - 1}\u0000`;
function paint(html: string) {
  const done = tr(html).replace(/\u0000(\d+)\u0000/g, (_, i: string) => held[Number(i)] ?? "");
  held = [];
  app.innerHTML = done;
}

// ---- the visit to HelpHub
const SEEN_KEY = "404.seen";
const VISIT_KEY = "404.visit";
const LIMIT_SEC = Number(new URLSearchParams(location.search).get("limit")) || 180; // ?limit=20 for a rehearsal
const seen = () => { try { return localStorage.getItem(SEEN_KEY) === "1"; } catch { return false; } };
function broke(visit: Visit) {
  try { localStorage.setItem(SEEN_KEY, "1"); sessionStorage.setItem(VISIT_KEY, JSON.stringify(visit)); } catch { /* private mode */ }
  hub?.destroy();
  hub = null;
  location.hash = "#/reveal";
  draw();
}
const lastVisit = (): Visit | null => { try { return JSON.parse(sessionStorage.getItem(VISIT_KEY) ?? "null") as Visit | null; } catch { return null; } };

// One bar at the bottom of every screen but the list, always within reach of the thumb:
// "back" on the side where reading starts, "forward" on the side where it ends, in both languages.
const bar = (forward?: { href: string; label: string }) => `<nav class="a-bar"><a class="a-bar__back" href="#/"><i class="a-arrow a-arrow--back"></i>לרשימה</a>${forward ? `<a class="a-bar__fwd" href="${e(forward.href)}">${forward.label}<i class="a-arrow"></i></a>` : ""}</nav>`;

// ---- pieces of the card
const head = (no: string) => `<header class="k-head"><p class="k-head__title">404<br />אדם<br />לא נמצא</p><span class="k-head__no">${e(no)}</span></header>`;
const foot = `<footer class="k-foot"><span>אין שמות. אין מעקב.</span><span class="k-foot__brand">HELPHUB</span></footer>`;
const cell = (label: string, value: string, cls = "") => `<div class="k-cell"><span class="k-label">${e(label)}</span><p class="k-value ${cls}">${value}</p></div>`;
/** which side of a quote is showing on a testimony card */
let side: "source" | "he" = lang === "he" ? "he" : "source";

function home(): string {
  const mine = readChoices();
  return `<section class="k-card">${head("0405")}
    <div class="k-row k-lang"><span class="k-label">${lang === "he" ? "שפה · Language" : "Language · שפה"}</span>${(["he", "en"] as Lang[]).map((l) =>
      `<button class="k-lang__pick" data-lang="${l}" lang="${l}"><span class="k-lang__text">${l === "he" ? "עברית" : "English"}${l === lang ? penCircle(l === "he" ? 71 : 72) : ""}</span></button>`).join("")}</div>
    <div class="k-row"><div class="k-cell"><span class="k-label">עדויות</span>
      <p class="k-value a-lead">כל משפט בסרט היה בדיה.<br />דברים כאלה קרו לאנשים האלה במציאות.</p></div></div>
    ${voices.map((v, i) => `<a class="a-rowlink" href="#/voice/${e(v.id)}"><span class="k-label">${String(i + 1).padStart(2, "0")} · בסרט</span>
      <span class="a-rowlink__line">${hold(exact(v.film_line_he))}</span><span class="a-rowlink__who" dir="ltr">${hold(v.name)}</span></a>`).join("")}
    <a class="a-rowlink" href="#/choices"><span class="k-label">הבחירות שלך</span>
      <span class="a-rowlink__line">${mine ? "ארבע החלטות, ומה החדר בחר." : "אין בחירות שמורות בטלפון הזה."}</span></a>
    <a class="a-rowlink" href="#/helphub"><span class="k-label">HelpHub</span>
      <span class="a-rowlink__line">האפליקציה מהסרט. היא לא אמיתית.</span></a>
    <a class="a-rowlink" href="#/reveal"><span class="k-label">המספרים</span>
      <span class="a-rowlink__line">מה שכן אמיתי.</span></a>
    <a class="a-rowlink" href="#/archive"><span class="k-label">${lang === "en" ? "The archive" : "הארכיון"}</span>
      <span class="a-rowlink__line">${lang === "en" ? "Real court cases, and the routes people were moved along. Search and filter." : "תיקים אמיתיים בבתי משפט, והמסלולים שבהם הועברו בני אדם. לחפש ולסנן."}</span></a>
    <div class="k-cell k-cell--grow"><span class="k-label">לשמור בטלפון</span>
      <p class="k-note" style="margin:0">בתפריט הדפדפן: ״הוספה למסך הבית״. אחרי פתיחה אחת זה עובד גם בלי רשת.</p></div>${foot}</section>`;
}

/** The moment HelpHub stops: what the viewer did in there, then what is real. Every figure has its source. */
function reveal(): string {
  const v = lastVisit();
  const stage = (name: string) => funnel.stages.find((x) => x.stage === name);
  const est = stage("estimated");
  const pros = stage("prosecuted");
  const n = (x: number) => x.toLocaleString("en-US");
  const time = v ? `${Math.floor(v.seconds / 60)}:${String(v.seconds % 60).padStart(2, "0")}` : "";
  const fact = (figure: string, text: string, source: string) => `<div class="k-row"><div class="k-cell"><p class="k-value a-figure" dir="ltr">${e(figure)}</p><p class="a-plain">${text}</p><p class="k-note">${hold(exact(source))}</p></div></div>`;
  return `<section class="k-card">${head("0404")}
    <div class="k-row"><div class="k-cell"><span class="k-label">HelpHub</span>
      <p class="k-value a-lead">${v?.why === "pay" ? "ההזמנה לא בוצעה.<br />אין את מי לשלוח." : v?.why === "time" ? "שלוש דקות.<br />זה הספיק." : "HelpHub לא אמיתית."}</p></div></div>
    ${v ? `<div class="k-row">${cell("הזמן שלך בפנים", `<span dir="ltr">${time}</span>`)}${cell("אנשים שפתחת", String(v.opened))}${cell("הוספת לסל", v.added ? "כן" : "לא")}${v.flipped ? cell(lang === "en" ? "Turned over" : "הפכת", String(v.flipped)) : ""}</div>
    <div class="k-row"><div class="k-cell"><p class="a-plain">${v.opened ? "דפדפת בהם כמו במוצרים. " : ""}האפליקציה הומצאה. המספרים שמתחת לא.</p></div></div>` : ""}
    <div class="k-row"><div class="k-cell" style="padding-bottom:6px"><span class="k-label">מה שכן אמיתי</span></div></div>
    ${fact("50,000,000", "בני אדם חיים בעבדות מודרנית.", FACTS.people.source)}
    ${fact(n(ILO_2022.childrenInForcedLabour), "ילדים בעבודת כפייה.", FACTS.people.source)}
    ${fact("$236,000,000,000", "רווח בשנה מעבודת כפייה.", FACTS.profit.source)}
    ${est ? fact(n(est.value), `בני אדם בעבדות מודרנית בארצות הברית (אומדן, ${est.year}).`, est.source_name) : ""}
    ${pros ? fact(n(pros.value), `תיקי אישום פדרליים שנפתחו בארצות הברית בשנת הכספים ${pros.year}.`, pros.source_name) : ""}
    <div class="k-cell k-cell--grow"><p class="k-note" style="margin:0">המספרים באים ממקורות, משנים ומשיטות ספירה שונות.</p></div>
    ${foot}</section><nav class="a-bar"><a class="a-bar__fwd a-bar__fwd--only" href="#/">האנשים האמיתיים<i class="a-arrow"></i></a></nav>`;
}

function voice(v: Voice, i: number): string {
  const next = voices[(i + 1) % voices.length]!;
  const hasHe = Boolean(v.quote_he);
  const showHe = side === "he" && hasHe;
  const pick = (key: "source" | "he", label: string) => `<button class="k-lang__pick" data-side="${key}"><span class="k-lang__text">${label}${(key === "he") === showHe ? penCircle(key === "he" ? 81 : 82) : ""}</span></button>`;
  return `<section class="k-card">${head(`05${String(i + 1).padStart(2, "0")}`)}
    <div class="k-row">${cell("שם", `<span dir="ltr">${hold(v.name)}</span>`, "a-name")}${cell("עדות", `${i + 1} / ${voices.length}`)}</div>
    <div class="k-row">${cell("בסרט", hold(exact(v.film_line_he)))}</div>
    <div class="k-row"><div class="k-cell"><span class="k-label">במציאות</span><p class="a-plain">${hold(exact(v.one_line_he))}</p>${lang === "en" && exact(v.one_line_he) !== v.one_line_he ? `<p class="k-note">תרגום שלנו</p>` : ""}</div></div>
    <div class="k-row"><div class="k-cell"><span class="k-label">בלשונה</span>
      <p class="k-value a-quote" ${showHe ? 'dir="rtl" lang="he"' : 'dir="ltr" lang="en"'}>${showHe ? hold(v.quote_he) : `“${hold(v.quote_en)}”`}</p>
      ${showHe && v.quote_he_note ? `<p class="k-note">${e(v.quote_he_note)}</p>` : ""}</div></div>
    ${hasHe ? `<div class="k-row k-lang">${pick("source", "מקור")}${pick("he", "תרגום")}</div>` : ""}
    <div class="k-cell k-cell--grow"><span class="k-label">מקור הדברים</span>
      <p class="a-plain"><a href="${e(v.source_url)}" target="_blank" rel="noopener noreferrer">${hold(v.source_publisher)}</a>${v.source_date ? ` · <span dir="ltr">${e(v.source_date)}</span>` : ""}</p></div>
    ${v.origin_country ? `<a class="a-rowlink a-road" href="#/road/${e(v.id)}"><span class="k-label">${lang === "en" ? "Her road" : "הדרך שלה"}</span>
      <span class="a-rowlink__line">${lang === "en" ? "On the map, and what the records say about the same road." : "על המפה, ומה הרשומות אומרות על אותה דרך."}</span></a>` : ""}
    ${foot}</section>${bar({ href: `#/voice/${next.id}`, label: "העדות הבאה" })}`;
}

function choices(): string {
  const got = readChoices();
  const row = (i: number) => {
    const d = decisions[i]!;
    const mine = got?.mine[i] ?? null;
    const room = got?.room[i] ?? null;
    const option = (c: Choice) => `<span class="a-opt${mine === c ? " a-opt--mine" : ""}">${e(d.options[c])}${mine === c ? penCircle(d.n * 10 + c) : ""}</span>`;
    return `<div class="k-row"><div class="k-cell"><span class="k-label">${d.n} · ${e(d.key)}</span><p class="a-plain a-q">${e(d.question)}</p>
      <p class="a-opts">${option(0)}${option(1)}</p>
      <p class="k-note">${mine === null ? "לא בחרת. " : ""}${room !== null ? `החדר בחר: ${e(d.options[room])}` : ""}</p></div></div>`;
  };
  return `<section class="k-card">${head("0406")}
    <div class="k-row">${cell("הבחירות שלך", got ? "ארבע החלטות" : "אין בחירות שמורות")}</div>
    ${got ? decisions.map((_, i) => row(i)).join("") : `<div class="k-row"><div class="k-cell"><p class="a-plain">הבחירות מגיעות לכאן מהטלפון בסוף ההקרנה. בטלפון הזה לא נשמרו בחירות.</p></div></div>`}
    <div class="k-cell k-cell--grow"><span class="k-label">סיכום</span>
      <p class="k-value">התוצאה הייתה זהה בכל המסלולים.</p>
      ${got ? `<p class="k-note">הבחירות שמורות רק בטלפון הזה. <button class="a-erase" id="erase">למחוק אותן</button></p>` : ""}</div>
    ${foot}</section>${bar()}`;
}

/** The archive behind the 404 (archive.ts): real cases and routes, to dig through. */
function archive(): string {
  const tab = (key: "cases" | "routes" | "countries", label: string) => `<button class="r-tab" data-drawer="${key}" aria-pressed="${archiveDrawer() === key}">${label}</button>`;
  const en = lang === "en";
  return `<section class="k-card a-archive">${head("0407")}
    <div class="k-row"><div class="k-cell"><span class="k-label">${en ? "The archive" : "הארכיון"}</span>
      <p class="k-value a-lead">${en ? "What the piece is built on. Dig." : "על מה העבודה בנויה. לחפור."}</p></div></div>
    <div class="k-row r-tabs">${tab("cases", en ? `Cases (${archiveCount().toLocaleString("en-US")})` : `תיקים (${archiveCount().toLocaleString("en-US")})`)}${tab("routes", en ? "Routes" : "מסלולים")}${tab("countries", en ? "Countries" : "מדינות")}</div>
    <div class="k-cell k-cell--grow" id="r-body">${archiveBody()}</div>${foot}</section>${bar()}`;
}
let archiveRead = false;

function road(v: Voice, i: number): string {
  return `<section class="k-card a-archive">${head(`06${String(i + 1).padStart(2, "0")}`)}
    <div class="k-row">${cell(lang === "en" ? "Her road" : "הדרך שלה", `<span dir="ltr">${hold(v.name)}</span>`, "a-name")}</div>
    <div class="k-cell k-cell--grow" id="r-body">${roadBody(v)}</div>${foot}</section>${bar({ href: `#/voice/${v.id}`, label: lang === "en" ? "Back to her words" : "חזרה לעדות" })}`;
}

function draw() {
  const [, name, arg] = location.hash.split("/");
  if ((name === "archive" || name === "road") && !archiveRead) {
    app.hidden = false;
    hub?.destroy(); hub = null;
    paint(`<section class="k-card">${head("0407")}<div class="k-cell k-cell--grow"><p class="a-plain">${lang === "en" ? "Opening the archive…" : "פותחים את הארכיון…"}</p></div>${foot}</section>`);
    void loadArchive().then(() => { archiveRead = true; if (location.hash.startsWith("#/archive") || location.hash.startsWith("#/road")) draw(); });
    return;
  }
  // the first visit opens straight into HelpHub, as if it were the app itself
  if (name === "helphub" || (!name && !seen())) {
    app.hidden = true;
    hub ??= mountHelpHub(hubHost, { strip: false, paths: false, welcome: !seen(), reality: { limitSec: LIMIT_SEC, onBreak: broke }, onOrder: () => {}, onClose: () => {} });
    return;
  }
  hub?.destroy();
  hub = null;
  app.hidden = false;
  const i = name === "voice" || name === "road" ? voices.findIndex((v) => v.id === arg) : -1;
  paint(i >= 0 && name === "road" ? road(voices[i]!, i) : i >= 0 ? voice(voices[i]!, i) : name === "choices" ? choices() : name === "reveal" ? reveal() : name === "archive" ? archive() : home());
  const card = app.querySelector<HTMLElement>(".a-archive");
  if (card) wireArchive(card, draw);
  for (const el of app.querySelectorAll<HTMLElement>("[data-country]")) el.addEventListener("click", () => { showCountry(el.dataset.country!); location.hash = "#/archive"; });
  drawPens(app);
  for (const el of app.querySelectorAll<HTMLElement>("[data-lang]")) el.addEventListener("click", () => setLang(el.dataset.lang as Lang));
  for (const el of app.querySelectorAll<HTMLElement>("[data-side]")) el.addEventListener("click", () => { side = el.dataset.side as typeof side; draw(); });
  document.getElementById("erase")?.addEventListener("click", () => {
    try { localStorage.removeItem(CHOICES_KEY); } catch { /* nothing was kept */ }
    draw();
  });
}

let last = "";
addEventListener("hashchange", () => {
  const page = location.hash.split("/").slice(0, 3).join("/");
  draw();
  if (page !== last) scrollTo(0, 0);
  last = page;
});
takeChoices();
draw();

// ---- keep working without a network: hand the service worker everything this page uses
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  void navigator.serviceWorker.register("./sw.js").then(async () => {
    const worker = (await navigator.serviceWorker.ready).active;
    const base = import.meta.env.BASE_URL;
    const used = performance.getEntriesByType("resource").map((r) => r.name).filter((url) => url.startsWith(location.origin));
    const photos = ["suitcase", "clean", "elder", "baby", "build", "farm", "fish", "factory", "rings", "maria", "olena", "blessing", "thuy", "jose", "ion"].map((k) => `${base}helphub/img/${k}.jpg`);
    worker?.postMessage({ cache: [location.pathname, ...used, ...photos] });
  }).catch(() => { /* no offline copy; the page still works online */ });
}
