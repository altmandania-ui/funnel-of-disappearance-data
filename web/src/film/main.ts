import "../styles/fonts.css";
import "../styles/tokens.css";
import "./film.css";

import { AudioEngine } from "../audio/engine";
import { Narrator } from "../audio/speech";
import { fetchSnapshot } from "../data/api";
import { derive } from "../data/derive";
import { CTDC_2026 as C, CTDC_HARM_2026 as HARM, DOL_2024 as DOL, ILO_2022 as ILO } from "../data/facts";
import type { Survivor } from "../data/types";
import { byId, escapeHtml as e } from "../ui/dom";

/**
 * The story of one woman, as a short film in seven shots. Over each shot there are three layers, and
 * only one is on screen at a time:
 *   story  — what happens to her (fiction: she is AI-generated and says so on the cover, so no real person's story is invented)
 *   number — how often it happens, one figure only (CTDC, ILO, the live API)
 *   person — a real person who lived that step: an approved survivor from data/survivors.json,
 *            with their own name, their photo only if their source published one (linked, never
 *            copied), and their quote verbatim, read by a machine voice
 * The viewer goes deeper by pressing (screen, Space, or "deeper"), or picks a layer from the three
 * buttons. The viewer's name (optional) is used on screen only; it is not stored or sent anywhere.
 */

const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "he";
const he = lang === "he";
const n = (x: number) => Math.round(x).toLocaleString("en-US");

type Layer = "story" | "number" | "person";
const LAYERS: Layer[] = ["story", "number", "person"];
/**
 * The number layer shows people, never percentages, always at the same scale: one pixel is one person.
 * `count` people fill the screen (and screen after screen when they do not fit); `lit` of them are in
 * the accent colour; `parts` splits the people into labelled blocks side by side. `note` is the small print.
 */
interface Part { label: string; count: number }
interface Shot { line: string; /** shown instead of a count of people (e.g. a number of countries) */ figure?: string; /** the small label over the photo */ by?: string; count: number; lit?: number; parts?: Part[]; text: string; note: string; who: string; stamp?: string }
interface Numbers { estimated: number; detected: number; labour: number }
/** New people in modern slavery per day: the ILO's 10 million more in five years, as a daily average (our arithmetic). */
const PER_DAY = Math.round(ILO.increaseSince2016 / (5 * 365.25) / 100) * 100;
const CTDC_DOCS = HARM.documents, CTDC_DEBT = HARM.debt;

const T = he
  ? {
      kicker: "האישה בתמונות אינה אדם אמיתי: התמונות נוצרו בבינה מלאכותית. האנשים שמדברים והמספרים — אמיתיים.", title: "404: אדם לא נמצא", enter: "לצפות · עם צליל", name: "השם שלכם (לא חובה, לא נשמר)",
      note: "שבע תמונות מטלפון. בכל אחת לחצו כדי לרדת שכבה: הסיפור, המספר, האדם האמיתי.",
      layer: { story: "מה קרה לה", number: "כמה זה קורה", person: "מי עבר את זה באמת" } as Record<Layer, string>,
      unit: "כל פיקסל — אדם אחד", screens: (k: number, of: number) => `מסך ${n(k)} מתוך ${n(of)}`,
      byHer: "צילמה: היא", byThem: "צילמו: מי שמחזיקים בה",
      deeper: "עוד שכבה", next: "לסצנה הבאה", last: "סוף",
      real: "אדם אמיתי · דיבר בשמו", end1: "האישה שראיתם לא קיימת.", end2: "הם כן.", data: "לכל הנתונים", again: "מההתחלה",
      source: "ציטוטים: מילה במילה מהמקור של כל אחד, ב־data/survivors.json · CTDC Global Synthetic Dataset v2026 · ILO / Walk Free / IOM 2022 · UN SDG 16.2.2",
      shots: (d: Numbers, name: string): Shot[] => [
        { line: `״היי${name ? ` ${name}` : ""}! מצאתי לך עבודה בחו״ל.״`, count: PER_DAY, text: "בני אדם נוספים נלכדים בכל יום", note: `ממוצע: 10 מיליון נוספו בחמש שנים (ILO 2022) · החישוב היומי שלנו · ${C.recruitedByCloseCirclePct}% גויסו על ידי מישהו קרוב (CTDC)`, who: "shandra-woworuntu" },
        { line: "משכורת טובה. הטיסה עליהם. זו התמונה האחרונה שהיא צילמה.", count: d.labour, text: "בני אדם בעבודת כפייה", note: `ILO / Walk Free / IOM 2022 · ${C.falsePromisesPct}% מהמזוהים קיבלו הבטחות שקריות (CTDC)`, who: "ronny-marty" },
        { line: "״את הדרכון נשמור אצלנו.״", count: CTDC_DOCS, text: "בני אדם שהדרכון שלהם נלקח", note: "ורק מתוך מי שזוהו ותועדו במאגר CTDC. השאר לא נספרו", who: "lydia-catina-amaya" },
        { line: "מעכשיו יש לה מחיר. וחוב שלא נגמר.", count: CTDC_DEBT, text: "בני אדם כלואים בחוב שאי אפשר להחזיר", note: "ורק מתוך מי שזוהו ותועדו במאגר CTDC. השאר לא נספרו", who: "suamhirs-piraino-guzman" },
        { line: "דלת נעולה. והם ממשיכים לצלם.", count: 0, parts: [
            { label: "התעללות נפשית, פיזית או מינית", count: HARM.abuse }, { label: "בלי אוכל, שינה או רופא", count: HARM.deniedNeeds },
            { label: "איומים", count: HARM.threats }, { label: "שעות עבודה בלי סוף", count: HARM.hours }, { label: "סמים ואלכוהול בכפייה", count: HARM.drugs }],
          text: "מה עשו להם", note: "רק מתוך מי שזוהו ותועדו במאגר CTDC. אדם אחד יכול לעבור כמה מהם", who: "bella-hounakey" },
        { line: "היא לא היחידה.", count: d.estimated, text: "בני אדם בעבדות מודרנית, היום", note: "ILO / Walk Free / IOM 2022", who: "ima-matul" },
        { line: "מזרן אחד ריק. היא יצאה.", count: d.estimated, lit: d.detected, text: `זוהו בשנה אחת — הפיקסלים הכתומים. מתוך ${n(d.estimated)}.`, note: "UN SDG 16.2.2 (UNODC) · ILO 2022 · סדר גודל, לא שיעור", stamp: "404: אדם לא נמצא", who: "fainess-lipenga" },
      ],
    }
  : {
      kicker: "The woman in the photos is not a real person: the photos were generated with AI. The people who speak, and the numbers, are real.", title: "404: Human Not Found", enter: "Watch · with sound", name: "Your name (optional, not stored)",
      note: "Seven phone photos. In each, press to go one layer deeper: the story, the number, the real person.",
      layer: { story: "What happened to her", number: "How often", person: "Who really lived it" } as Record<Layer, string>,
      unit: "every pixel is one person", screens: (k: number, of: number) => `screen ${n(k)} of ${n(of)}`,
      byHer: "photo taken by: her", byThem: "photo taken by: the people holding her",
      deeper: "One layer deeper", next: "Next scene", last: "End",
      real: "A real person · in their own name", end1: "The woman you watched does not exist.", end2: "They do.", data: "All the data", again: "Again",
      source: "Quotes: verbatim from each person's source, kept in data/survivors.json · CTDC Global Synthetic Dataset v2026 · ILO / Walk Free / IOM 2022 · UN SDG 16.2.2",
      shots: (d: Numbers, name: string): Shot[] => [
        { line: `“Hi${name ? ` ${name}` : ""}! I found you a job abroad.”`, count: PER_DAY, text: "more people are trapped every day", note: `average: 10 million more in five years (ILO 2022) · the daily figure is our arithmetic · ${C.recruitedByCloseCirclePct}% recruited by someone close (CTDC)`, who: "shandra-woworuntu" },
        { line: "Good pay. They pay the flight. This is the last photo she took.", count: d.labour, text: "people in forced labour", note: `ILO / Walk Free / IOM 2022 · ${C.falsePromisesPct}% of those identified were given false promises (CTDC)`, who: "ronny-marty" },
        { line: "“We will keep your passport.”", count: CTDC_DOCS, text: "people whose passport was taken", note: "and only among those identified and recorded by CTDC. Nobody counted the rest", who: "lydia-catina-amaya" },
        { line: "Now she has a price. And a debt that never ends.", count: CTDC_DEBT, text: "people trapped by a debt they could never repay", note: "and only among those identified and recorded by CTDC. Nobody counted the rest", who: "suamhirs-piraino-guzman" },
        { line: "A locked door. And they keep taking pictures.", count: 0, parts: [
            { label: "psychological, physical or sexual abuse", count: HARM.abuse }, { label: "no food, sleep or doctor", count: HARM.deniedNeeds },
            { label: "threats", count: HARM.threats }, { label: "endless working hours", count: HARM.hours }, { label: "forced drugs or alcohol", count: HARM.drugs }],
          text: "what was done to them", note: "only among those identified and recorded by CTDC. One person can suffer several", who: "bella-hounakey" },
        { line: "She is not the only one.", count: d.estimated, text: "people in modern slavery, today", note: "ILO / Walk Free / IOM 2022", who: "ima-matul" },
        { line: "One empty mattress. She got out.", count: d.estimated, lit: d.detected, text: `identified in one year: the orange pixels. Out of ${n(d.estimated)}.`, note: "UN SDG 16.2.2 (UNODC) · ILO 2022 · an order of magnitude, not a rate", stamp: "404: Human Not Found", who: "fainess-lipenga" },
      ],
    };

/**
 * The default story: an ordinary day. A young woman drinks coffee, gets dressed, eats, scrolls, goes
 * out, sleeps. In every ordinary thing she uses there are dolls: the people who made it. She never
 * notices. Each object is a real good from the US Department of Labor's forced-labour list.
 * `?story=her` shows the other story instead (one woman's own photos, then her captors').
 */
const story = new URLSearchParams(location.search).get("story") === "her" ? "her" : "day";
const places = new Intl.DisplayNames([lang], { type: "region" });
const where = (codes: readonly string[]) => codes.map((c) => places.of(c) ?? c).join(he ? " · " : " · ");
if (story === "day") Object.assign(T, he ? {
  kicker: "האישה אינה אמיתית והבובות הן בובות: התמונות נוצרו בבינה מלאכותית. המוצרים, המדינות, המספרים והאנשים שמדברים — אמיתיים.",
  note: "יום רגיל, בשבע תמונות. בכל אחת לחצו כדי לרדת שכבה.",
  layer: { story: "היום שלה", number: "מאיפה זה בא", person: "מי עבד ככה באמת" },
  end1: "היא לא עשתה שום דבר רע.", end2: "היא פשוט לא ראתה אותם.",
  source: "המוצרים והמדינות: US Department of Labor, List of Goods Produced by Child Labor or Forced Labor, 2024 · ILO / Walk Free / IOM 2022 · ציטוטים: מילה במילה מהמקור של כל אחד",
  shots: (d: Numbers, _name: string): Shot[] => [
    { by: "07:10 · קפה", line: "בוקר. קפה לפני הכול.", figure: String(DOL.coffee.forced.length), count: 0, text: "מדינות שבהן קפה מיוצר בעבודת כפייה", note: `${where(DOL.coffee.forced)} · ועבודת ילדים ב־${DOL.coffee.child} מדינות`, who: "harold-d-souza" },
    { by: "07:40 · ארון", line: "מה ללבוש היום?", figure: String(DOL.garments.forced.length), count: 0, text: "מדינות שבהן בגדים נתפרים בעבודת כפייה", note: where(DOL.garments.forced), who: "flor-molina" },
    { by: "13:20 · מקרר", line: "משהו קטן לאכול.", figure: String(DOL.fish.forced.length), count: 0, text: "מדינות שבהן דגים נדוגים בעבודת כפייה", note: where(DOL.fish.forced), who: "ima-matul" },
    { by: "20:05 · ספה", line: "שוקולד מול הטלוויזיה.", figure: String(DOL.cocoa.child), count: 0, text: "מדינות שבהן ילדים קוטפים קקאו", note: `עבודת כפייה: ${where(DOL.cocoa.forced)}`, who: "kwami-adoboe-herrera" },
    { by: "21:30 · מראה", line: "יוצאים. רק עגילים.", figure: String(DOL.gold.child), count: 0, text: "מדינות שבהן ילדים כורים זהב", note: `עבודת כפייה: ${where(DOL.gold.forced)}`, who: "bella-hounakey" },
    { by: "00:45 · מיטה", line: "עוד קצת טלפון לפני השינה.", figure: String(DOL.electronics.forced.length), count: 0, text: "מדינות שבהן אלקטרוניקה מיוצרת בעבודת כפייה", note: where(DOL.electronics.forced), who: "ronny-marty" },
    { by: "02:00 · לילה טוב", line: "לילה טוב.", count: d.labour, text: "בני אדם בעבודת כפייה. הם עשו את היום שלה.", note: `ILO / Walk Free / IOM 2022 · ${DOL.forcedGoods} סוגי מוצרים מ־${DOL.forcedCountries} מדינות ברשימת עבודת הכפייה`, who: "evelyn-chumbow" },
  ],
} : {
  kicker: "The woman is not real and the dolls are dolls: the photos were generated with AI. The goods, the countries, the numbers and the people who speak are real.",
  note: "An ordinary day, in seven photos. In each, press to go one layer deeper.",
  layer: { story: "Her day", number: "Where it comes from", person: "Who really worked like this" },
  end1: "She did nothing wrong.", end2: "She just never saw them.",
  source: "Goods and countries: US Department of Labor, List of Goods Produced by Child Labor or Forced Labor, 2024 · ILO / Walk Free / IOM 2022 · quotes: verbatim from each person's source",
  shots: (d: Numbers, _name: string): Shot[] => [
    { by: "07:10 · coffee", line: "Morning. Coffee first.", figure: String(DOL.coffee.forced.length), count: 0, text: "countries where coffee is produced with forced labour", note: `${where(DOL.coffee.forced)} · and child labour in ${DOL.coffee.child} countries`, who: "harold-d-souza" },
    { by: "07:40 · wardrobe", line: "What to wear today?", figure: String(DOL.garments.forced.length), count: 0, text: "countries where clothes are sewn with forced labour", note: where(DOL.garments.forced), who: "flor-molina" },
    { by: "13:20 · fridge", line: "Something small to eat.", figure: String(DOL.fish.forced.length), count: 0, text: "countries where fish is caught with forced labour", note: where(DOL.fish.forced), who: "ima-matul" },
    { by: "20:05 · sofa", line: "Chocolate in front of the TV.", figure: String(DOL.cocoa.child), count: 0, text: "countries where children harvest cocoa", note: `forced labour: ${where(DOL.cocoa.forced)}`, who: "kwami-adoboe-herrera" },
    { by: "21:30 · mirror", line: "Going out. Just earrings.", figure: String(DOL.gold.child), count: 0, text: "countries where children mine gold", note: `forced labour: ${where(DOL.gold.forced)}`, who: "bella-hounakey" },
    { by: "00:45 · bed", line: "A little more phone before sleep.", figure: String(DOL.electronics.forced.length), count: 0, text: "countries where electronics are made with forced labour", note: where(DOL.electronics.forced), who: "ronny-marty" },
    { by: "02:00 · good night", line: "Good night.", count: d.labour, text: "people in forced labour. They made her day.", note: `ILO / Walk Free / IOM 2022 · ${DOL.forcedGoods} kinds of goods from ${DOL.forcedCountries} countries on the forced-labour list`, who: "evelyn-chumbow" },
  ],
});

document.documentElement.lang = lang;
document.documentElement.dir = he ? "rtl" : "ltr";
document.querySelectorAll<HTMLElement>("[data-t]").forEach((el) => (el.textContent = (T as unknown as Record<string, string>)[el.dataset.t!] ?? ""));
byId<HTMLInputElement>("name").placeholder = T.name;
byId<HTMLAnchorElement>("data").href = `${import.meta.env.BASE_URL}${he ? "" : "?lang=en"}`;

const CLIPS = [1, 2, 3, 4, 5, 6, 7].map((i) => `${import.meta.env.BASE_URL}${story === "day" ? "day" : "film"}/${String(i).padStart(2, "0")}.jpg`);
/** Who is holding the camera: her own selfies first, then the people who hold her. */
const HERS = 2;
const video = byId<HTMLImageElement>("video"), audio = new AudioEngine(), narrator = new Narrator();
let numbers: Numbers = { estimated: 50e6, detected: 52_928, labour: 27_600_000 };
let viewer = "", shots: Shot[] = T.shots(numbers, viewer), people = new Map<string, Survivor>();
let index = -1, layer: Layer = "story", ready = false, timers: number[] = [];

for (const src of CLIPS) new Image().src = src; // warm the cache
byId("dots").innerHTML = CLIPS.map(() => "<li></li>").join("");

const isUrl = (s: string | null) => !!s && /^https:\/\//.test(s);
const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

function personCard(s: Survivor) {
  const story = he ? s.one_line_he : null, year = s.trafficking_type === "slavery" ? (s.source_date ?? "").slice(0, 4) : "";
  return `
    <p class="f-real__label">${e(T.real)}${year ? ` · ${e(year)}` : ""}</p>
    ${isUrl(s.image_url) ? `<img class="f-real__photo" src="${e(s.image_url)}" alt="${e(s.name)}" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
    <p class="f-real__name" dir="ltr">${e(s.name)}</p>
    <blockquote class="f-real__quote" dir="ltr">“${e(s.quote_en)}”</blockquote>
    ${story ? `<p class="f-real__story">${e(story)}</p>` : ""}
    <p class="f-real__source" dir="ltr">${e(s.source_publisher)}${s.image_rights_note && isUrl(s.image_url) ? ` · ${e(s.image_rights_note)}` : ""}</p>`;
}

/** Put one layer on screen and take the others off. */
function setLayer(next: Layer) {
  layer = next;
  const s = shots[index]!, person = people.get(s.who);
  narrator.stop();
  for (const l of LAYERS) {
    const el = byId(`layer-${l}`);
    el.hidden = l !== next;
    el.classList.remove("f-in"); void el.offsetWidth; if (l === next) el.classList.add("f-in");
  }
  byId("screen").dataset.layer = next; // the shot dims and steps back as you go deeper
  byId("layers").querySelectorAll<HTMLButtonElement>("button[data-layer]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.layer === next)));
  const last = next === "person" || (next === "number" && !person);
  byId("deeper").textContent = last ? (index === shots.length - 1 ? T.last : T.next) : T.deeper;

  if (next === "number") {
    byId("stamp").hidden = true;
    if (audio.enabled) audio.impact(0.7);
    flood(s);
    if (s.stamp) later(FLOOD_MS + 900, () => { byId("stamp").hidden = false; if (audio.enabled) audio.impact(1); });
  } else cancelAnimationFrame(floodFrame);
  if (next === "person" && person) {
    byId("layer-person").innerHTML = personCard(person);
    if (audio.enabled) { audio.impact(0.4); narrator.speak(person.quote_en ?? ""); }
  }
}

// ---- the field: one pixel, one person. Always the same scale, so 5,500 is a small square and
// 50,000,000 is screen after screen after screen.
const FLOOD_MS = 3200, FLIP_MS = 85;
let floodFrame = 0;
function flood(s: Shot) {
  cancelAnimationFrame(floodFrame);
  const cv = byId<HTMLCanvasElement>("field"), ctx = cv.getContext("2d")!;
  if (s.figure) { cv.width = cv.width; return; } // a plain figure (countries, not people): nothing to count out
  const w = (cv.width = innerWidth), h = (cv.height = innerHeight), screen = w * h;
  const img = ctx.createImageData(w, h), px = new Uint32Array(img.data.buffer);
  const WHITE = 0xffe6e6e6, DIM = 0xff4a4a4a, ORANGE = 0xff007aff; // little-endian ABGR
  const figure = byId("figure"), unit = byId("figure-unit"), base = `${T.unit} · ${s.note}`;
  const started = performance.now();

  if (s.parts) {
    // blocks side by side, each one square of its people, labelled underneath
    figure.textContent = "";
    const sides = s.parts.map((p) => Math.ceil(Math.sqrt(p.count))), gap = 28;
    const total = sides.reduce((a, b) => a + b, 0) + gap * (sides.length - 1);
    const top = Math.round(h * 0.42), order = he ? [...sides.keys()] : [...sides.keys()];
    let x = Math.round((w - total) / 2);
    const boxes = order.map((k) => { const box = { x, side: sides[k]!, part: s.parts![k]! }; x += sides[k]! + gap; return box; });
    if (he) boxes.reverse().forEach((b, k, all) => (b.x = k === 0 ? Math.round((w - total) / 2) : all[k - 1]!.x + all[k - 1]!.side + gap));
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / FLOOD_MS);
      for (const b of boxes) {
        const fill = Math.floor(b.part.count * p);
        for (let i = 0; i < fill; i++) px[(top + Math.floor(i / b.side)) * w + b.x + (i % b.side)] = WHITE;
      }
      ctx.putImageData(img, 0, 0);
      ctx.direction = he ? "rtl" : "ltr"; ctx.textAlign = "center"; ctx.fillStyle = "#e6e6e6";
      for (const b of boxes) {
        ctx.font = `600 15px ${getComputedStyle(document.documentElement).getPropertyValue("--font-mono")}`;
        ctx.fillText(n(b.part.count * p), b.x + b.side / 2, top - 12);
        ctx.font = `300 14px ${getComputedStyle(document.documentElement).getPropertyValue("--font-sans")}`;
        wrap(ctx, b.part.label, b.x + b.side / 2, top + b.side + 22, Math.max(110, b.side));
      }
      if (audio.enabled) { audio.noise(0.05 + 0.5 * p); audio.sub(0.3 + 0.6 * p, 32); }
      if (p < 1) floodFrame = requestAnimationFrame(tick); else if (audio.enabled) audio.impact(0.9);
    };
    floodFrame = requestAnimationFrame(tick);
    return;
  }

  const screens = Math.max(1, Math.ceil(s.count / screen));
  const litPerScreen = (s.lit ?? 0) / screens;
  if (screens === 1) {
    // fits: a square in the middle, filling row by row
    const side = Math.ceil(Math.sqrt(s.count)), x0 = Math.round((w - side) / 2), y0 = Math.round((h - side) / 2);
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / FLOOD_MS), fill = Math.floor(s.count * p);
      for (let i = 0; i < fill; i++) px[(y0 + Math.floor(i / side)) * w + x0 + (i % side)] = WHITE;
      ctx.putImageData(img, 0, 0);
      figure.textContent = n(fill);
      if (audio.enabled) { audio.noise(0.05 + 0.4 * p); audio.sub(0.3 + 0.4 * p, 34); }
      if (p < 1) floodFrame = requestAnimationFrame(tick); else { figure.textContent = n(s.count); if (audio.enabled) audio.impact(0.8); }
    };
    floodFrame = requestAnimationFrame(tick);
    return;
  }

  // does not fit: fill one screen, then flip through the rest, one screen of people every few frames
  const firstMs = 1400;
  let page = 0;
  const paint = (people: number, lit: number) => {
    px.fill(0xff000000);
    for (let i = 0; i < people; i++) px[i] = WHITE;
    for (let k = 0; k < lit; k++) px[Math.floor(Math.random() * people)] = ORANGE;
  };
  const tick = (now: number) => {
    const t = now - started;
    if (t < firstMs) {
      const fill = Math.floor(screen * (t / firstMs));
      for (let i = 0; i < fill; i++) px[i] = WHITE;
      figure.textContent = n(fill);
      unit.textContent = `${T.screens(1, screens)} · ${base}`;
    } else {
      const next = Math.min(screens, 1 + Math.floor((t - firstMs) / FLIP_MS) + 1);
      if (next !== page) {
        page = next;
        const people = page === screens ? s.count - screen * (screens - 1) : screen;
        paint(people, Math.round(litPerScreen * (people / screen)));
        figure.textContent = n(Math.min(s.count, screen * page));
        unit.textContent = `${T.screens(page, screens)} · ${base}`;
        if (audio.enabled) audio.click(0.25);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (audio.enabled) audio.noise(0.1 + 0.6 * Math.min(1, t / (firstMs + FLIP_MS * screens)));
    if (page < screens) floodFrame = requestAnimationFrame(tick);
    else {
      if (audio.enabled) audio.impact(1);
      if (s.lit) {
        // and then the white goes dark, and only the ones who were found are left
        for (let i = 0; i < px.length; i++) if (px[i] === WHITE) px[i] = DIM;
        ctx.putImageData(img, 0, 0);
        figure.textContent = n(s.lit);
      }
    }
  };
  floodFrame = requestAnimationFrame(tick);
}

/** Centred text, wrapped to a width, line by line downwards. */
function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number) {
  const words = text.split(" "), lines: string[] = [];
  let line = "";
  for (const word of words) { const test = line ? `${line} ${word}` : word; if (ctx.measureText(test).width > width && line) { lines.push(line); line = word; } else line = test; }
  lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * 18));
}

function show(i: number) {
  timers.forEach(clearTimeout); timers = [];
  narrator.stop();
  index = i; ready = false;
  const s = shots[i]!;
  byId("line").textContent = s.line;
  byId("figure").textContent = s.figure ?? "0";
  byId("figure-text").textContent = s.text;
  byId("layer-number").classList.toggle("f-number--parts", !!s.parts);
  byId("figure-unit").textContent = s.figure ? s.note : `${T.unit} · ${s.note}`;
  byId("stamp").textContent = s.stamp ?? "";
  byId("layers").hidden = true;
  byId("dots").querySelectorAll("li").forEach((li, k) => li.classList.toggle("f-dot--on", k <= i));
  byId("layers").querySelector<HTMLButtonElement>('[data-layer="person"]')!.hidden = !people.get(s.who);

  // the story layer, alone, while the shot plays
  for (const l of LAYERS) byId(`layer-${l}`).hidden = true;
  byId("screen").dataset.layer = "story";
  layer = "story";

  const cut = byId("cut");
  cut.classList.remove("f-cut--go"); void cut.offsetWidth; cut.classList.add("f-cut--go");
  video.src = CLIPS[i]!;
  byId("backdrop").style.backgroundImage = `url("${CLIPS[i]!}")`;
  byId("by").textContent = s.by ?? (i < HERS ? T.byHer : T.byThem);
  byId("screen").classList.toggle("f-screen--theirs", story === "her" && i >= HERS);
  video.classList.remove("f-shot"); void video.offsetWidth; video.classList.add("f-shot");
  if (audio.enabled) {
    audio.impact(0.5 + 0.08 * i);
    audio.sub(0.15 + 0.1 * i, 40 - 2 * i);
    audio.noise(i < 3 ? 0.04 : 0.12 + 0.08 * (i - 3));
    audio.tone(i >= 3 ? 0.08 : 0, 200);
  }
  later(1200, () => setLayer("story"));
  later(2600, () => { ready = true; byId("layers").hidden = false; }); // the choices come once the photo has been looked at
}

/** Press: one layer deeper; past the last layer, the next scene. */
function deeper() {
  if (!ready) return;
  const s = shots[index]!, order = LAYERS.filter((l) => l !== "person" || people.get(s.who));
  const k = order.indexOf(layer);
  if (k < order.length - 1) setLayer(order[k + 1]!);
  else if (table) idle(); // back to the table: the next object is the room's choice
  else if (index < shots.length - 1) show(index + 1);
  else finish();
}

// ---- table mode: the story is driven by real objects. Each object on the table carries a tag with a
// code; holding it up to the laptop's camera opens that object's photo. Keys 1-7 do the same without a camera.
const table = new URLSearchParams(location.search).has("table");
let lastScan = 0;
function idle() {
  timers.forEach(clearTimeout); timers = [];
  narrator.stop(); cancelAnimationFrame(floodFrame);
  index = -1; ready = false;
  for (const l of LAYERS) byId(`layer-${l}`).hidden = true;
  byId("layers").hidden = true;
  byId("idle").hidden = false;
  if (audio.enabled) { audio.hush(); audio.sub(0.2, 36); }
}
function pick(i: number) {
  if (i < 0 || i >= shots.length || i === index) return;
  byId("idle").hidden = true;
  show(i);
}
async function watchTable() {
  byId("idle-line").textContent = he ? "קחו חפץ מהשולחן." : "Take an object from the table.";
  byId("idle-sub").textContent = he ? "הראו את התווית שלו למצלמה" : "Show its tag to the camera";
  idle();
  const Detector = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> } }).BarcodeDetector;
  if (!Detector || !navigator.mediaDevices?.getUserMedia) return; // no camera scanning here: the number keys still work
  try {
    const cam = byId<HTMLVideoElement>("cam");
    cam.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 1280, height: 720 } });
    await cam.play();
    cam.hidden = false;
    const detector = new Detector({ formats: ["qr_code"] });
    window.setInterval(async () => {
      if (performance.now() - lastScan < 2500) return;
      try {
        const found = (await detector.detect(cam)).map((c) => /^404:(\d)$/.exec(c.rawValue)).find(Boolean);
        if (found) { lastScan = performance.now(); pick(Number(found[1]) - 1); }
      } catch { /* a frame that could not be read */ }
    }, 300);
  } catch { /* camera refused: the number keys still work */ }
}

function finish() {
  timers.forEach(clearTimeout);
  cancelAnimationFrame(floodFrame);
  narrator.stop();
  if (audio.enabled) { audio.hush(); audio.setBed("none"); }
  byId("end2").textContent = T.end2;
  byId("people").innerHTML = shots.map((s) => people.get(s.who)).filter((p): p is Survivor => !!p).map((p) => `
    <li class="f-person">
      ${isUrl(p.image_url) ? `<img src="${e(p.image_url)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'f-person__blank'}))">` : `<span class="f-person__blank"></span>`}
      <span dir="ltr">${e(p.name)}</span>
    </li>`).join("");
  byId("end").hidden = false;
}

// the three layer buttons, and "deeper"
byId("layers").innerHTML = LAYERS.map((l) => `<button class="f-layers__pick" data-layer="${l}" dir="auto">${e(T.layer[l])}</button>`).join("") +
  `<button class="f-layers__deeper" id="deeper" dir="auto"></button>`;
byId("layers").addEventListener("click", (ev) => {
  ev.stopPropagation();
  const b = (ev.target as HTMLElement).closest<HTMLButtonElement>("button");
  if (!b || !ready) return;
  if (b.dataset.layer) setLayer(b.dataset.layer as Layer); else deeper();
});

byId("form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  viewer = byId<HTMLInputElement>("name").value.trim();
  shots = T.shots(numbers, viewer);
  audio.start(); audio.setBed("static");
  byId("cover").hidden = true;
  if (table) void watchTable(); else show(0);
});
byId("screen").addEventListener("click", (ev) => { if (!(ev.target as HTMLElement).closest(".f-real")) deeper(); });
addEventListener("keydown", (ev) => {
  if (!byId("cover").hidden || !byId("end").hidden) return;
  if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); deeper(); }
  else if (table && /^[1-7]$/.test(ev.key)) pick(Number(ev.key) - 1);
  else if (table && ev.key === "Escape") idle();
  else if (["1", "2", "3"].includes(ev.key) && ready) setLayer(LAYERS[Number(ev.key) - 1]!);
});
byId("again").addEventListener("click", () => { byId("end").hidden = true; if (audio.enabled) audio.setBed("static"); show(0); });

const data = derive(await fetchSnapshot());
numbers = { estimated: data.estimated, detected: data.detected || 52_928, labour: data.labour };
people = new Map(data.survivors.map((s) => [s.id, s]));
shots = T.shots(numbers, viewer);
