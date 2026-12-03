import "../styles/fonts.css";
import "../screening/card.css";
import "./testimonies.css";

import { byId, escapeHtml as e } from "../ui/dom";
import { lang, rememberLang, setLang, type Lang } from "../ui/lang";
import { partsLinks, partUrl } from "../ui/parts";
import { countryName } from "./iso";
import { sweep } from "./sweep";
import { INK_FILTERS, crowd, dash, painting, person as brushPerson } from "./ink";

/**
 * The page the film ends on: the real people, in their own words, and the numbers with their sources.
 * Plain and readable, on a phone and on a laptop. Every figure is read from the data server (or, on
 * the public site, from a snapshot of it): nothing on this page is typed in by hand.
 * The testimonies come from /api/survivors, which only ever returns entries a person approved and
 * that are confirmed public, without the internal notes. Photos are linked from their source.
 */
declare const __STATIC_DATA__: boolean;
rememberLang();
const app = byId("app");
const t = (he: string, en: string) => (lang === "en" ? en : he);
const num = (n: number) => n.toLocaleString("en-US");

interface Survivor {
  id: string; name: string; image_url: string | null; image_rights_note: string | null;
  quote_en: string | null; quote_he?: string | null; quote_he_note?: string | null; one_line_he: string | null;
  trafficking_type: string | null; source_title: string; source_url: string; source_publisher: string; source_date: string | null;
}
interface Source { name: string; url?: string; fetchedAt?: string | null }
interface Stage { id: string; label: string; value: number; year: number; breakdown?: { forcedLabour?: number; forcedMarriage?: number }; source?: Source; related?: { forcedLabourProfitUsdPerYear?: number; source?: Source } }
interface UsStage { stage: string; value: number; period: string; label_he: string; unit: string; source_name: string; source_url: string }
interface Year { year: number; countries: number; total: number }
interface Country { iso3: string; country: string; headlineYearValue: { year: number; value: number } | null }
interface IlFact { value?: number; year?: number; source: string; url: string; [k: string]: unknown }
interface Data {
  israel: Record<string, IlFact> | null;
  survivors: { survivors: Survivor[] } | null;
  funnel: { stages: Stage[] } | null;
  us: { stages: UsStage[] } | null;
  detected: { byYear: Year[]; headlineYear: Year; countries: Country[]; sources: Source[] } | null;
  news: { total: number; hours: number; partial?: boolean; sources?: Source[] } | null;
}
const ROUTES: Record<Exclude<keyof Data, "israel">, string> = { survivors: "/api/survivors", funnel: "/api/funnel", us: "/api/funnel?country=USA", detected: "/api/detected", news: "/api/news?hours=24&limit=300" };

async function load(): Promise<Data> {
  const keys = ["israel", ...Object.keys(ROUTES)] as (keyof Data)[];
  const got = await Promise.all(keys.map(async (k) => {
    // israel.json is a file of figures entered by hand, each with its source; the rest come from the data server
    try { const r = await fetch(k === "israel" || __STATIC_DATA__ ? `${import.meta.env.BASE_URL}data/${k}.json` : ROUTES[k]); return r.ok ? await r.json() : null; } catch { return null; }
  }));
  return Object.fromEntries(keys.map((k, i) => [k, got[i]])) as unknown as Data;
}

// ---- testimonies
const FILM = ["lydia-catina-amaya", "angela-guanzon", "judith-dulaz", "fainess-lipenga", "ima-matul", "evelyn-chumbow"];
const TYPES: Record<string, [string, string]> = { labor: ["עבודת כפייה", "Forced labour"], sex: ["סחר למטרות מין", "Sex trafficking"], slavery: ["עבדות", "Slavery"] };
const typeName = (key: string | null) => (key && TYPES[key] ? t(...TYPES[key]) : "");
let people: Survivor[] = [];
let filter = "all";
let query = "";

function person(s: Survivor): string {
  const inFilm = FILM.includes(s.id);
  const date = s.source_date ? ` · ${e(s.source_date.slice(0, 4))}` : "";
  return `<article class="t-person">
    ${s.image_url ? `<figure class="t-photo"><img src="${e(s.image_url)}" alt="${e(t(`תצלום של ${s.name}`, `Photograph of ${s.name}`))}" loading="lazy" referrerpolicy="no-referrer" />
      ${s.image_rights_note ? `<figcaption dir="ltr" lang="en">${e(s.image_rights_note)}</figcaption>` : ""}</figure>` : ""}
    <div class="t-person__body">
      <p class="t-tags">${inFilm ? `<span class="t-tag t-tag--film">${t("בסרט", "In the film")}</span>` : ""}${typeName(s.trafficking_type) ? `<span class="t-tag">${typeName(s.trafficking_type)}</span>` : ""}</p>
      <h3 class="t-name" dir="ltr" lang="en">${e(s.name)}</h3>
      ${s.quote_en ? `<blockquote class="t-quote" dir="ltr" lang="en">“${e(s.quote_en)}”</blockquote>` : ""}
      ${s.quote_he ? `<blockquote class="t-quote t-quote--he" dir="rtl" lang="he">״${e(s.quote_he)}״<span class="t-small"> ${e(s.quote_he_note ?? "תרגום שלנו")}</span></blockquote>` : ""}
      ${s.one_line_he ? `<p class="t-line" dir="rtl" lang="he">${e(s.one_line_he)}</p>` : ""}
      <p class="t-src">${t("מקור", "Source")}: <a href="${e(s.source_url)}" target="_blank" rel="noopener" dir="ltr">${e(s.source_publisher || s.source_title)}</a>${date}</p>
    </div></article>`;
}

function listPeople() {
  const q = query.trim().toLowerCase();
  const shown = people.filter((s) => (filter === "all" || s.trafficking_type === filter) && (!q || s.name.toLowerCase().includes(q)));
  byId("people").innerHTML = shown.map(person).join("") || `<p class="t-empty">${t("אין תוצאות.", "No results.")}</p>`;
  byId("count").textContent = t(`${shown.length} מתוך ${people.length}`, `${shown.length} of ${people.length}`);
  for (const img of byId("people").querySelectorAll("img")) img.addEventListener("error", () => img.closest("figure")?.remove());
}

// ---- Israel: every figure comes from israel.json, shown with its own year and source
const INDICATORS: [string, string][] = [
  ["ניצול של פגיעוּת", "Abuse of vulnerability"], ["הטעיה", "Deception"], ["הגבלת תנועה", "Restriction of movement"], ["בידוד", "Isolation"],
  ["אלימות פיזית ומינית", "Physical and sexual violence"], ["הפחדה ואיומים", "Intimidation and threats"], ["החזקת מסמכי זיהוי", "Retention of identity documents"],
  ["עיכוב שכר", "Withholding of wages"], ["שעבוד חוב", "Debt bondage"], ["תנאי עבודה ומגורים פוגעניים", "Abusive working and living conditions"], ["שעות נוספות מופרזות", "Excessive overtime"],
];
const ilSrc = (f: IlFact | undefined) => (f ? `<p class="t-src">${f.year ? `${f.year} · ` : ""}${t("מקור", "Source")}: <a href="${e(f.url)}" target="_blank" rel="noopener" dir="ltr">${e(f.source)}</a></p>` : "");

// ---- Israel as painted plates: every figure from israel.json gets an ink painting, and where the
// figure is a count or a share, the painting carries it (how many are stamped, how much ground they stand on).
// ---- Israel as six things to do with the data. In each, the viewer's hand changes the drawing and
// the figure follows the hand. Words are kept to one line; sources and caveats are under "source".
const narrow = () => matchMedia("(max-width: 640px)").matches;
const more = (html: string) => `<details class="t-more"><summary>${t("מקור", "Source")}</summary>${html}</details>`;
const ring = `<i class="t-plate__tap"></i>`;
/** One plate of the board: what the viewer plays with, the figure it drives, one line, the source. */
const plate = (game: string, play: string, figure: string, title: string, src: string, data = "") =>
  `<figure class="t-plate t-plate--wide" data-game="${game}" ${data}><div class="t-plate__art">${play}</div>
    <div class="t-plate__info"><p class="t-plate__n" dir="ltr" data-n>${e(figure)}</p><h3 class="t-plate__title">${title}</h3>${more(src)}</div></figure>`;

/** Whole numbers that add up to `total`, as close to the given shares as whole numbers get. */
function seats(shares: number[], total: number): number[] {
  const sum = shares.reduce((a, b) => a + b, 0), raw = shares.map((v) => (v / sum) * total), out = raw.map(Math.floor);
  const byRest = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((x, y) => y[0] - x[0]);
  for (let k = 0; out.reduce((a, b) => a + b, 0) < total; k++) out[byRest[k % byRest.length]![1]]!++;
  return out;
}

function israelPlates(il: Record<string, IlFact>): { play: string; plates: string[] } {
  const sec = il.migrant_workers_by_sector_pct, workers = il.migrant_workers_total, rate = il.gsi_prevalence_per_1000, inv = il.trafficking_investigations, vic = il.recognized_trafficking_victims;
  const pros = il.prostitution_total, minors = il.prostitution_minors_new_estimate, court = il.labor_trafficking_prosecutions, fee = il.recruitment_fee_filipino_usd;
  const out: string[] = [], flip = lang === "en"; // Hebrew fills from the right
  let play = "";

  // 1. A hundred workers in one crowd. Press a trade and its people walk out of the crowd and stand on their share of the ground.
  if (workers?.value && sec) {
    const total = workers.value;
    const groups = [
      { art: painting("care", t("מטפלת דוחפת כיסא גלגלים", "A caregiver pushing a wheelchair")), pct: Number(sec.caregiving), he: "סיעוד", en: "Caregiving" },
      { art: painting("build", t("פועל בניין נושא שק", "A construction worker carrying a sack")), pct: Number(sec.construction), he: "בנייה", en: "Construction" },
      { art: painting("farm", t("עובד חקלאות קוטף", "A farm worker picking")), pct: Number(sec.agriculture), he: "חקלאות", en: "Agriculture" },
    ];
    const rest = Math.max(0, Math.round((100 - groups.reduce((a, g) => a + g.pct, 0)) * 10) / 10);
    const shares = [...groups.map((g) => g.pct), rest], heads = seats(shares, 100), K = 0.45, CW = 20, RH = 46;
    // who belongs to which trade: a fixed shuffle, so the trades are mixed in the crowd
    const trade: number[] = heads.flatMap((n, k) => Array.from({ length: n }, () => k));
    let seed = 227;
    for (let i = trade.length - 1; i > 0; i--) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const j = seed % (i + 1); [trade[i], trade[j]] = [trade[j]!, trade[i]!]; }
    const place = (x: number) => (flip ? x : 1000 - CW - x);
    const taken = shares.map(() => 0);
    let edge = 0;
    const zone = shares.map((p) => { const z = { from: edge, cols: Math.max(1, Math.floor((p * 10) / CW)) }; edge += p * 10; return z; });
    const rows = Math.max(...heads.map((n, k) => Math.ceil(n / zone[k]!.cols)));
    const top = 2 * RH + 26, tall = top + rows * RH + 6;
    const crowdSvg = `<svg class="t-sort" viewBox="0 0 1000 ${tall}" role="img" aria-label="${e(t("מאה דמויות: כל אחת היא אחוז אחד ממהגרי העבודה", "A hundred figures: each is one percent of the migrant workers"))}"><g filter="url(#ink)">${trade.map((k, i) => {
      const j = taken[k]!++, z = zone[k]!;
      return `<g class="t-sort__p" data-k="${k}" style="--x0:${place((i % 50) * CW)}px;--y0:${Math.floor(i / 50) * RH}px;--x1:${place(z.from + (j % z.cols) * CW)}px;--y1:${top + Math.floor(j / z.cols) * RH}px"><path d="${brushPerson(900 + i, 0, 0, K)}"/></g>`;
    }).join("")}</g></svg>`;
    const people = (pct: number) => Math.round((total * pct) / 100 / 100) * 100;
    out.push(plate("sort", `${crowdSvg}<div class="t-share">${groups.map((g, k) => `<button class="t-share__cell" style="--p:${g.pct}" data-k="${k}" data-people="${people(g.pct)}" aria-label="${e(t(g.he, g.en))}">${g.art}${k === 0 ? ring : ""}<i class="t-share__ground"></i><span class="t-share__label"><b dir="ltr">${g.pct}%</b> ${t(g.he, g.en)}</span></button>`).join("")}
        ${rest > 0 ? `<div class="t-share__rest" style="--p:${rest}"><i class="t-share__ground"></i></div>` : ""}</div>`,
      num(total), t("מהגרי עבודה בישראל. רובם אינם בעבודת כפייה.", "migrant workers in Israel. Most are not in forced labour."),
      `<p>${t("כל דמות היא אחוז אחד מהעובדים. האחוזים מעוגלים לדמות שלמה. להיות מהגר עבודה זה גורם סיכון, לא עבדות.", "Each figure is one percent of the workers. Percentages are rounded to a whole figure. Being a migrant worker is a risk factor, not slavery.")}</p>${ilSrc(workers)}${ilSrc(sec)}`, `data-total="${total}"`));
  }

  // 2. Hold the suitcase: the fee is counted into it, one note at a time.
  if (fee?.value) {
    const notes = 120, per = fee.value / notes, cols = 12;
    const pile = `<svg class="t-notes" viewBox="0 0 ${cols * 50} ${(notes / cols) * 26 + 6}" aria-hidden="true"><g filter="url(#ink)">${Array.from({ length: notes }, (_, i) => `<path d="${dash((i % cols) * 50 + 6, Math.floor(i / cols) * 26 + 14, (i % cols) * 50 + 42, Math.floor(i / cols) * 26 + 13, 15, i + 1)}"/>`).join("")}</g></svg>`;
    out.push(plate("hold", `<div class="t-hold" role="button" tabindex="0" aria-label="${e(t("להחזיק כדי לספור את הכסף", "Hold to count the money"))}">${painting("suitcase", t("מזוודה ישנה", "An old suitcase"))}${pile}${ring}</div>`,
      "$0", t("דמי תיווך כדי לעבוד בישראל.", "the recruitment fee to work in Israel."),
      `<p>${t(`מה ששילמו עובדים מהפיליפינים, לפני היום הראשון בעבודה. כל פס דיו: $${num(per)}.`, `What workers from the Philippines paid, before the first day of work. Each ink bar: $${num(per)}.`)}</p>${ilSrc(fee)}`, `data-per="${per}" data-notes="${notes}"`));
  }

  // The game: a thousand residents on one sheet. The viewer pushes them off it by hand; the few who
  // cannot move are the estimate. The figure counts who is still on the paper, and ends on the rate.
  if (rate?.value) {
    const lit = Math.round(rate.value);
    play = `<figure class="t-play t-play--full" data-total="1000" data-lit="${lit}" data-figure="${rate.value}">
      <div class="t-play__field"><canvas role="img" aria-label="${e(t(`אלף דמויות מצוירות. ${lit} מהן לא זזות.`, `A thousand drawn figures. ${lit} of them do not move.`))}"></canvas>${ring}</div>
      <div class="t-play__info"><p class="t-plate__n" dir="ltr" data-n>${num(1000)}</p>
        <h3 class="t-plate__title"><span class="t-play__before">${t("תושבים בישראל.", "residents of Israel.")}</span><span class="t-play__after">${t("מכל 1,000 תושבים בישראל, בעבדות מודרנית.", "of every 1,000 residents of Israel, in modern slavery.")}</span></h3>
        <button class="t-play__skip" aria-label="${e(t("לפנות את הדף", "Clear the sheet"))}"></button>
        ${more(`<p>${t(`אומדן. ${rate.value} עוגל ל־${lit} דמויות שלמות. מי מהדמויות נשארת הוא ציור, לא נתון.`, `An estimate. ${rate.value} is rounded to ${lit} whole figures. Which figures stay is a drawing, not data.`)}</p>${ilSrc(rate)}`)}</div></figure>`;
  }

  // 4. Two years of the same count: press a year and the people it lost fade out, or come back.
  if (vic?.value && typeof vic.prev === "number" && vic.year && vic.prev > vic.value) {
    const cols = narrow() ? 20 : 39;
    out.push(plate("years", `${crowd(vic.prev, vic.value, cols, t(`${vic.prev} דמויות, ${vic.value} מהן בדיו מלא`, `${vic.prev} figures, ${vic.value} of them in full ink`))}
      <p class="t-years" dir="ltr"><button data-count="${vic.prev}" aria-pressed="true">${vic.year - 1}</button><button data-count="${vic.value}" aria-pressed="false">${vic.year}${ring}</button></p>`,
      num(vic.prev), t("קורבנות סחר שהמדינה הכירה בהם בשנה.", "trafficking victims the state recognised in a year."),
      `<p>${t("כל דמות היא אדם אחד.", "Each figure is one person.")}${inv ? t(` ב־${vic.year} נפתחו ${inv.total} חקירות סחר: ${inv.sex} על סחר למטרות מין, ${inv.forced_labor} על עבודת כפייה.`, ` In ${vic.year}, ${inv.total} trafficking investigations were opened: ${inv.sex} for sex trafficking, ${inv.forced_labor} for forced labour.`) : ""}</p>
      ${ilSrc(vic)}${inv && inv.source !== vic.source ? ilSrc(inv) : ""}`));
  }

  // 5. Four years, four judges' chairs. Touch each to see who sat in it. The zero is the source's own
  // sentence; if that sentence ever changes, the plate is dropped and no zero is shown.
  if (typeof court?.text === "string" && /^No labor trafficking prosecution initiated in four consecutive years/.test(court.text)) out.push(plate("chairs",
    `<div class="t-chairs">${[0, 1, 2, 3].map((i) => `<button class="t-chairs__one" aria-label="${e(t(`שנה ${i + 1}`, `Year ${i + 1}`))}">${painting("chair", "")}<b dir="ltr">0</b>${i === 0 ? ring : ""}</button>`).join("")}</div>`,
    "0", t("תיקי אישום על סחר לעבודת כפייה, בארבע שנים.", "prosecutions for labour trafficking, in four years."),
    `<p class="t-plate__quote" dir="ltr" lang="en">“${e(court.text)}”</p>${ilSrc(court)}`));

  // 6. A line of ages. Drag the figure along it: it grows and shrinks with the age, and takes ink at the age the survey found.
  const ages = String(pros?.avg_entry_age ?? "").split("-").map(Number).filter((n) => n > 0);
  if (pros?.value && ages.length) {
    const lo = Math.min(...ages), hi = Math.max(...ages), A0 = 5, A1 = 30, X = (age: number) => 70 + ((age - A0) / (A1 - A0)) * 860;
    out.push(plate("age", `<svg class="t-age" viewBox="0 0 1000 400" role="slider" tabindex="0" aria-label="${e(t("גיל", "Age"))}" aria-valuemin="${A0}" aria-valuemax="${A1}" aria-valuenow="26">
        <g filter="url(#ink)"><path d="${dash(40, 352, 960, 351, 3, 5)}"/><path class="t-age__band" d="${dash(X(lo), 366, X(hi + 1), 365, 13, 9)}"/>
          ${[5, 10, 15, 20, 25, 30].map((a) => `<path d="${dash(X(a), 344, X(a), 360, 2.4, a)}"/>`).join("")}
          <g class="t-age__who"><path d="${brushPerson(1314, -20, -90, 1)}"/></g></g>
        ${[5, 10, 15, 20, 25, 30].map((a) => `<text x="${X(a)}" y="392" text-anchor="middle">${a}</text>`).join("")}<circle class="t-age__ring" r="26"/></svg>`,
      "26", t("גיל הכניסה הממוצע לזנות בישראל.", "the average age of entering prostitution in Israel."),
      `<p>${t(`לפי אותו סקר: כ־${num(pros.value)} אנשים בזנות, ${pros.pct_women}% מהם נשים. גודל הדמות הוא המחשה, לא נתון.`, `From the same survey: about ${num(pros.value)} people in prostitution, ${pros.pct_women}% of them women. The size of the figure is an illustration, not data.`)}</p>${ilSrc(pros)}
      ${minors?.value ? `<p>${t(`אומדן חדש: כ־${num(minors.value)} קטינים וקטינות בזנות (בסקר: ${num(Number(pros.minors))}).`, `A new estimate: about ${num(minors.value)} minors in prostitution (in the survey: ${num(Number(pros.minors))}).`)}</p>${ilSrc(minors)}` : ""}`, `data-lo="${lo}" data-hi="${hi}" data-figure="${ages.join("–")}"`));
  }
  return { play, plates: out };
}

/**
 * The plates share one frame, like the squares of a board: one is on the table at a time. The row of
 * squares under it is the board (filled once a plate has been played), and the arrows move along it.
 */
function stage(plates: string[]): string {
  if (!plates.length) return "";
  const back = lang === "en" ? "←" : "→", on = lang === "en" ? "→" : "←";
  return `<div class="t-stage">${plates.join("")}
    <nav class="t-stage__nav" aria-label="${t("מעבר בין הציורים", "Move between the drawings")}">
      <button class="t-stage__go" data-go="-1" aria-label="${t("הקודם", "Previous")}">${back}</button>
      <div class="t-stage__board">${plates.map((_, i) => `<button class="t-stage__sq" data-at="${i}" aria-label="${i + 1} / ${plates.length}"></button>`).join("")}</div>
      <button class="t-stage__go" data-go="1" aria-label="${t("הבא", "Next")}">${on}</button></nav></div>`;
}

/** Everything the viewer can do on the board. Each game drives its own figure; a plate counts as played once its figure has been reached. */
function israelInteract(root: HTMLElement) {
  const game = root.querySelector<HTMLElement>(".t-play");
  if (game) sweep(game, num);
  const plates = [...root.querySelectorAll<HTMLElement>(".t-stage .t-plate")], squares = [...root.querySelectorAll<HTMLElement>(".t-stage__sq")];
  if (!plates.length) return;
  let now = 0;
  const show = (i: number) => {
    now = Math.min(plates.length - 1, Math.max(0, i));
    plates.forEach((p, k) => p.classList.toggle("t-plate--now", k === now));
    squares.forEach((sq, k) => { sq.classList.toggle("t-stage__sq--now", k === now); sq.classList.toggle("t-stage__sq--done", plates[k]!.classList.contains("t-plate--played")); });
    for (const go of root.querySelectorAll<HTMLButtonElement>(".t-stage__go")) go.disabled = now + Number(go.dataset.go) < 0 || now + Number(go.dataset.go) >= plates.length;
    root.querySelector(".t-stage")!.classList.toggle("t-stage--next", plates[now]!.classList.contains("t-plate--played") && now < plates.length - 1);
  };
  const played = (fig: HTMLElement) => { fig.classList.add("t-plate--played"); show(now); };
  const touched = (fig: HTMLElement) => fig.classList.add("t-plate--touched"); // the pulsing ring has done its job
  const figureOf = (fig: HTMLElement) => fig.querySelector<HTMLElement>("[data-n]")!;
  const runs = new WeakMap<HTMLElement, number>();
  /** run a plate's figure from where it stands to `to` */
  const run = (fig: HTMLElement, to: number, lead = "") => {
    const n = figureOf(fig), from = Number(n.dataset.at ?? n.textContent!.replace(/[^\d.]/g, "")), t0 = performance.now(), id = (runs.get(n) ?? 0) + 1;
    runs.set(n, id);
    n.dataset.at = String(to);
    const tick = () => {
      if (runs.get(n) !== id) return;
      const k = Math.min(1, (performance.now() - t0) / 700);
      n.textContent = `${lead}${num(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))))}`;
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  };
  /** where a pointer is, in the drawing's own units */
  const inside = (svg: SVGSVGElement, event: PointerEvent) => { const box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [((event.clientX - box.left) / box.width) * vb.width, ((event.clientY - box.top) / box.height) * vb.height] as const; };

  for (const fig of plates) {
    const game = fig.dataset.game;
    if (game === "sort") {
      const svg = fig.querySelector(".t-sort")!, cells = [...fig.querySelectorAll<HTMLElement>("button.t-share__cell")];
      for (const cell of cells) cell.addEventListener("click", () => {
        const on = cell.classList.toggle("t-share__cell--on");
        svg.classList.toggle(`t-sort--${cell.dataset.k}`, on);
        const picked = cells.filter((c) => c.classList.contains("t-share__cell--on"));
        run(fig, picked.length ? picked.reduce((a, c) => a + Number(c.dataset.people), 0) : Number(fig.dataset.total));
        touched(fig); played(fig);
      });
    } else if (game === "hold") {
      const pad = fig.querySelector<HTMLElement>(".t-hold")!, notes = [...fig.querySelectorAll(".t-notes path")], per = Number(fig.dataset.per);
      let n = 0, timer = 0;
      const stop = () => { clearInterval(timer); timer = 0; };
      const start = () => {
        touched(fig);
        if (timer || n >= notes.length) return;
        timer = window.setInterval(() => {
          notes[n++]!.classList.add("t-notes__in");
          figureOf(fig).textContent = `$${num(Math.round(n * per))}`;
          if (n >= notes.length) { stop(); played(fig); }
        }, 28);
      };
      pad.addEventListener("pointerdown", (event) => { event.preventDefault(); start(); });
      for (const end of ["pointerup", "pointerleave", "pointercancel"]) pad.addEventListener(end, stop);
      pad.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); start(); } });
      pad.addEventListener("keyup", stop);
    } else if (game === "years") {
      const buttons = [...fig.querySelectorAll<HTMLElement>(".t-years button")];
      for (const b of buttons) b.addEventListener("click", () => {
        for (const other of buttons) other.setAttribute("aria-pressed", String(other === b));
        fig.classList.toggle("t-plate--later", b === buttons[1]);
        run(fig, Number(b.dataset.count));
        touched(fig); played(fig);
      });
    } else if (game === "chairs") {
      const chairs = [...fig.querySelectorAll<HTMLElement>(".t-chairs__one")];
      for (const c of chairs) c.addEventListener("click", () => { c.classList.add("t-chairs__one--seen"); touched(fig); if (chairs.every((x) => x.classList.contains("t-chairs__one--seen"))) played(fig); });
    } else if (game === "age") {
      const svg = fig.querySelector<SVGSVGElement>(".t-age")!, who = fig.querySelector<SVGGElement>(".t-age__who")!, ringEl = fig.querySelector<SVGCircleElement>(".t-age__ring")!, lo = Number(fig.dataset.lo), hi = Number(fig.dataset.hi);
      const set = (age: number) => {
        const a = Math.min(30, Math.max(5, age)), x = 70 + ((a - 5) / 25) * 860, size = 1.15 + ((Math.min(a, 18) - 5) / 13) * 1.95, hit = a >= lo && a < hi + 1;
        who.style.transform = `translate(${x}px, 350px) scale(${size})`;
        ringEl.setAttribute("cx", String(x)); ringEl.setAttribute("cy", String(350 - 45 * size));
        svg.classList.toggle("t-age--hit", hit);
        svg.setAttribute("aria-valuenow", String(Math.floor(a)));
        figureOf(fig).textContent = hit ? fig.dataset.figure! : String(Math.floor(a));
        if (hit) played(fig);
      };
      let age = 26, down = false;
      const drag = (event: PointerEvent) => { age = 5 + ((inside(svg, event)[0] - 70) / 860) * 25; set(age); touched(fig); };
      svg.addEventListener("pointerdown", (event) => { down = true; svg.setPointerCapture(event.pointerId); drag(event); });
      svg.addEventListener("pointermove", (event) => { if (down) drag(event); });
      for (const end of ["pointerup", "pointercancel"]) svg.addEventListener(end, () => { down = false; });
      svg.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault(); event.stopPropagation();
        age = Math.min(30, Math.max(5, Math.floor(age) + (event.key === "ArrowRight" ? 1 : -1))); set(age); touched(fig);
      });
      set(age);
    }
  }
  show(0);
  root.addEventListener("click", (event) => {
    const hit = event.target as HTMLElement, go = hit.closest<HTMLElement>("[data-go]"), at = hit.closest<HTMLElement>("[data-at]");
    if (go) show(now + Number(go.dataset.go)); else if (at) show(Number(at.dataset.at));
  });
  root.addEventListener("keydown", (event) => {
    if (!(event.target as HTMLElement).closest(".t-stage") || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    show(now + ((event.key === "ArrowLeft") === (lang !== "en") ? 1 : -1));
  });
}

function israelSection(il: Record<string, IlFact> | null): string {
  if (!il) return "";
  const { play, plates } = israelPlates(il);
  return `<section aria-labelledby="h-il">
    <h2 id="h-il">${t("ישראל", "Israel")}</h2>${INK_FILTERS}
    ${play}
    ${plates.length ? `<details class="t-box"><summary>${t("עוד נתונים על ישראל", "More figures on Israel")}</summary>${stage(plates)}</details>` : ""}
    <details class="t-box"><summary id="h-what">${t("מה נחשב עבדות מודרנית?", "What counts as modern slavery?")}</summary>
      <p>${t("ארגון העבודה הבינלאומי (ILO) מגדיר עבודת כפייה כך: כל עבודה או שירות שנדרשים מאדם תחת איום בעונש כלשהו, ושהאדם לא הציע את עצמו אליהם מרצונו (אמנה מס׳ 29, 1930).", "The International Labour Organization (ILO) defines forced labour as all work or service which is exacted from any person under the menace of any penalty and for which the said person has not offered himself voluntarily (Convention No. 29, 1930).")}</p>
      <p>${t("ה־ILO מונה 11 סימנים לעבודת כפייה:", "The ILO lists 11 indicators of forced labour:")}</p>
      <ol class="t-ind">${INDICATORS.map(([he, en]) => `<li>${t(he, en)}</li>`).join("")}</ol>
      <p>${t("רוב מהגרי העבודה אינם בעבודת כפייה. להיות מהגר עבודה זה גורם סיכון, לא עבדות.", "Most migrant workers are not in forced labour. Being a migrant worker is a risk factor, not slavery.")}</p>
      <p>${t("השאלה אם זנות היא ניצול מעצם טיבה שנויה במחלוקת. ישראל הולכת בדרך ״המודל הנורדי״, שרואה בזנות ניצול ואוסרת על צריכתה. אחרים מבחינים בין עבודת מין מרצון לבין סחר. מבחינה משפטית, רק מקרים של כפייה נחשבים סחר.", "Whether prostitution is exploitation by its nature is debated. Israel follows the abolitionist “Nordic model”, which treats prostitution as exploitation and bans buying it. Others distinguish voluntary sex work from trafficking. Legally, only coerced cases count as trafficking.")}</p>
      <p class="t-src">${t("מקור", "Source")}: <a href="https://www.ilo.org/publications/ilo-indicators-forced-labour" target="_blank" rel="noopener" dir="ltr">ILO Indicators of Forced Labour</a></p>
    </details>
  </section>`;
}

// ---- charts: one ink on paper, values written next to the marks, and the same numbers as a table
const srcLine = (s: Source | undefined, extra = "") => (s ? `<p class="t-src">${t("מקור", "Source")}: ${s.url ? `<a href="${e(s.url)}" target="_blank" rel="noopener" dir="ltr">${e(s.name)}</a>` : `<span dir="ltr">${e(s.name)}</span>`}${s.fetchedAt ? ` · ${t("נקרא", "read")} ${e(s.fetchedAt.slice(0, 10))}` : ""}${extra}</p>` : "");
const table = (head: string[], rows: (string | number)[][]) => `<details class="t-table"><summary>${t("הנתונים כטבלה", "The data as a table")}</summary><div class="t-table__scroll"><table><thead><tr>${head.map((h) => `<th>${e(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${typeof c === "number" ? num(c) : e(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;

function bars(rows: { label: string; value: number; note?: string; ltr?: boolean }[], unit = ""): string {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return `<div class="t-bars">${rows.map((r) => `<div class="t-bar"><p class="t-bar__label"><span${r.ltr ? ' dir="ltr"' : ""}>${e(r.label)}</span><b dir="ltr">${num(r.value)}${unit}</b></p>
    <div class="t-bar__track"><i style="width:${Math.max(0.15, (r.value / max) * 100)}%"></i></div>${r.note ? `<p class="t-small">${e(r.note)}</p>` : ""}</div>`).join("")}</div>`;
}

/** The last year most countries have reported on. The years after it are still coming in, and would read as a false drop. */
function lastFull(years: Year[]): number {
  const most = Math.max(0, ...years.map((y) => y.countries));
  let i = years.length - 1;
  while (i > 0 && years[i]!.countries < most * 0.5) i--;
  return i;
}

/** Detected victims per year. Years where far fewer countries have reported yet are drawn hollow and are not joined to the line. */
function lineChart(host: HTMLElement, years: Year[]) {
  const w = Math.max(280, host.clientWidth), h = Math.round(Math.min(300, Math.max(200, w * 0.5)));
  const left = 8, right = 8, top = 26, bottom = 26;
  const cut = lastFull(years);
  const full = years.slice(0, cut + 1), part = years.slice(cut + 1);
  const max = Math.max(...years.map((y) => y.total));
  const top5 = Math.ceil(max / 25000) * 25000;
  const x = (year: number) => left + ((year - years[0]!.year) / Math.max(1, years.at(-1)!.year - years[0]!.year)) * (w - left - right);
  const y = (v: number) => top + (1 - v / top5) * (h - top - bottom);
  const peak = full.reduce((a, b) => (b.total > a.total ? b : a));
  const label = (p: Year, anchor: string, dy = -10) => `<text x="${x(p.year)}" y="${y(p.total) + dy}" text-anchor="${anchor}" class="t-svg__val">${num(p.total)}</text>`;
  const grid = [0, 0.5, 1].map((k) => `<line x1="${left}" x2="${w - right}" y1="${y(top5 * k)}" y2="${y(top5 * k)}" class="t-svg__grid"/><text x="${left}" y="${y(top5 * k) - 4}" class="t-svg__axis">${num(top5 * k)}</text>`).join("");
  const ticks = years.filter((p, i) => i === 0 || i === years.length - 1 || p.year % 5 === 0).map((p) => `<text x="${x(p.year)}" y="${h - 6}" text-anchor="${p === years[0] ? "start" : p === years.at(-1) ? "end" : "middle"}" class="t-svg__axis">${p.year}</text>`).join("");
  host.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${e(t("נפגעי סחר שזוהו בעולם, לפי שנה", "Detected trafficking victims worldwide, by year"))}" direction="ltr">
    ${grid}${ticks}
    <polyline points="${full.map((p) => `${x(p.year)},${y(p.total)}`).join(" ")}" class="t-svg__line"/>
    ${full.map((p) => `<circle cx="${x(p.year)}" cy="${y(p.total)}" r="${p === peak || p === full.at(-1) ? 4.5 : 2.5}" class="t-svg__dot"><title>${p.year}: ${num(p.total)} (${p.countries} ${t("מדינות", "countries")})</title></circle>`).join("")}
    ${part.map((p) => `<circle cx="${x(p.year)}" cy="${y(p.total)}" r="4.5" class="t-svg__dot t-svg__dot--part"><title>${p.year}: ${num(p.total)} (${p.countries} ${t("מדינות", "countries")})</title></circle>`).join("")}
    ${label(peak, x(peak.year) > w * 0.8 ? "end" : "middle")}${full.at(-1) !== peak ? label(full.at(-1)!, "end", 20) : ""}
  </svg>`;
}

/** how many people one dot of the field stands for */
const DOT = 10_000;
/**
 * The opening field: every dot is 10,000 people, and together they are the world estimate. The
 * buttons light only part of it: the people in forced labour, and the people any authority found.
 */
function field(world: Stage & { breakdown?: { forcedLabour?: number; forcedMarriage?: number } }, found: Year | null) {
  const canvas = byId<HTMLCanvasElement>("field");
  const total = Math.round(world.value / DOT);
  const views: { he: string; en: string; value: number; say: [string, string] }[] = [
    { he: "כולם", en: "All of them", value: world.value, say: [`${num(world.value)} בני אדם. כל הנקודות.`, `${num(world.value)} people. Every dot.`] },
  ];
  if (world.breakdown?.forcedLabour) views.push({ he: "בעבודת כפייה", en: "In forced labour", value: world.breakdown.forcedLabour, say: [`${num(world.breakdown.forcedLabour)} מהם בעבודת כפייה.`, `${num(world.breakdown.forcedLabour)} of them are in forced labour.`] });
  if (world.breakdown?.forcedMarriage) views.push({ he: "בנישואי כפייה", en: "In forced marriage", value: world.breakdown.forcedMarriage, say: [`${num(world.breakdown.forcedMarriage)} מהם בנישואי כפייה.`, `${num(world.breakdown.forcedMarriage)} of them are in forced marriage.`] });
  if (found) views.push({ he: "שמישהו מצא", en: "Found by someone", value: found.total, say: [`${num(found.total)} זוהו בידי רשויות ב־${found.year}, ב־${found.countries} מדינות. ${Math.round(found.total / DOT)} נקודות מתוך ${num(total)}.`, `${num(found.total)} were detected by authorities in ${found.year}, in ${found.countries} countries. ${Math.round(found.total / DOT)} dots out of ${num(total)}.`] });
  // a fixed shuffle, so the lit dots are scattered and stay where they are between views
  const order = Array.from({ length: total }, (_, i) => i);
  let seed = 404;
  for (let i = total - 1; i > 0; i--) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const j = seed % (i + 1); [order[i], order[j]] = [order[j]!, order[i]!]; }
  const rank = new Int32Array(total);
  order.forEach((dot, r) => { rank[dot] = r; });
  let view = 0, lit = total, target = total, frame = 0;
  const draw = () => {
    const w = canvas.clientWidth, step = Math.max(5, Math.sqrt((w * Math.min(innerHeight * 0.55, w * 0.5)) / total));
    const cols = Math.max(1, Math.floor(w / step)), rows = Math.ceil(total / cols), dpr = Math.min(2, devicePixelRatio || 1);
    canvas.style.height = `${rows * step}px`;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(rows * step * dpr);
    const g = canvas.getContext("2d")!;
    g.scale(dpr, dpr);
    const few = lit < 40;
    for (let i = 0; i < total; i++) {
      const on = rank[i]! < lit;
      g.fillStyle = on ? "#faf9f5" : "#33322f";
      const r = on && few ? step * 0.48 : step * 0.3;
      g.beginPath(); g.arc((i % cols) * step + step / 2, Math.floor(i / cols) * step + step / 2, r, 0, Math.PI * 2); g.fill();
    }
  };
  const run = () => {
    cancelAnimationFrame(frame);
    const from = lit, t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const k = calm ? 1 : Math.min(1, (performance.now() - t0) / 900);
      lit = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      draw();
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    tick();
  };
  const pick = byId("field-pick");
  pick.innerHTML = views.map((v, i) => `<button data-view="${i}" aria-pressed="${i === view}">${t(v.he, v.en)}</button>`).join("");
  const show = (i: number) => {
    view = i;
    target = Math.max(1, Math.round(views[i]!.value / DOT));
    for (const b of pick.querySelectorAll("button")) b.setAttribute("aria-pressed", String(Number(b.dataset.view) === i));
    byId("field-say").textContent = t(...views[i]!.say);
    byId("hero-n").textContent = num(views[i]!.value);
    run();
  };
  for (const b of pick.querySelectorAll<HTMLElement>("button")) b.addEventListener("click", () => show(Number(b.dataset.view)));
  new ResizeObserver(draw).observe(canvas);
  show(0);
}

/** One figure as a typed line: the number, what it is, where it comes from. No box around it. */
const stat = (figure: string, text: string, source: string) => `<div class="t-stat"><p class="t-stat__n" dir="auto">${e(figure)}</p><p>${text}</p>${source}</div>`;

/** how much one dot stands for in the two dot lists of the data section */
const US_DOT = 100, COUNTRY_DOT = 100;
/** A number as dots: one dot per `unit`, and never fewer than one. Drawn by drawDots. */
const dots = (value: number, unit: number, dim = false) => `<canvas class="t-dots" data-n="${Math.max(1, Math.round(value / unit))}"${dim ? " data-dim" : ""} aria-hidden="true"></canvas>`;
/**
 * Draws every dot row of one group at the same dot size, so the rows can be compared by eye.
 * The size is set by the largest row: it should fill about half a screen, and no dot gets too small to see.
 */
function drawDots(group: HTMLElement) {
  const rows = [...group.querySelectorAll<HTMLCanvasElement>("canvas[data-n]")];
  const most = Math.max(...rows.map((c) => Number(c.dataset.n)));
  const paint = () => {
    const wide = Math.max(...rows.map((c) => c.clientWidth));
    if (!wide) return;
    const step = Math.min(8, Math.max(4, Math.floor(Math.sqrt((wide * Math.min(innerHeight * 0.6, wide * 0.5)) / most))));
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of rows) {
      const n = Number(c.dataset.n), w = c.clientWidth, cols = Math.max(1, Math.floor(w / step)), h = Math.ceil(n / cols) * step;
      c.style.height = `${h}px`;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      const g = c.getContext("2d")!;
      g.scale(dpr, dpr);
      const ink = getComputedStyle(c).color, lit = c.dataset.lit ? Number(c.dataset.lit) : n;
      const r = Math.max(1.5, step * 0.32), rtl = getComputedStyle(c).direction === "rtl";
      for (let i = 0; i < n; i++) {
        const x = (i % cols) * step + step / 2;
        g.fillStyle = ink;
        g.globalAlpha = i >= lit ? 0.18 : c.hasAttribute("data-dim") ? 0.42 : 1;
        g.beginPath(); g.arc(rtl ? w - x : x, Math.floor(i / cols) * step + step / 2, r, 0, Math.PI * 2); g.fill();
      }
    }
  };
  let last = 0;
  new ResizeObserver(() => { if (group.clientWidth !== last) { last = group.clientWidth; paint(); } }).observe(group);
}

function render(d: Data) {
  people = d.survivors?.survivors ?? [];
  people.sort((a, b) => (FILM.indexOf(a.id) + 1 || 99) - (FILM.indexOf(b.id) + 1 || 99));
  const types = [...new Set(people.map((s) => s.trafficking_type).filter((x): x is string => Boolean(x && TYPES[x])))];
  const world = d.funnel?.stages.find((s) => s.id === "estimated");
  const profit = world?.related?.forcedLabourProfitUsdPerYear;
  const us = d.us?.stages ?? [];
  const years = d.detected?.byYear ?? [];
  const partial = years.slice(lastFull(years) + 1);
  const head = d.detected?.headlineYear;
  const top = (d.detected?.countries ?? []).filter((c) => c.headlineYearValue && c.headlineYearValue.year === head?.year).sort((a, b) => b.headlineYearValue!.value - a.headlineYearValue!.value).slice(0, 10);
  const usSources = [...new Map(us.map((s) => [s.source_url, s])).values()];
  const newsWhole = d.news && !d.news.partial ? d.news : null; // a count with unanswered searches in it is not shown as a figure
  const usName = (s: UsStage) => (lang !== "en" ? s.label_he : s.stage === "estimated" ? "People living in modern slavery in the United States (estimate)" : s.unit.replace(/^./, (c) => c.toUpperCase()));
  const hash = location.hash.startsWith("#c=") ? location.hash : "";

  app.innerHTML = `
  ${__STATIC_DATA__ ? partsLinks("testimonies", lang) : ""}
  <header class="t-top">
    <p class="t-brand">404 · ${t("אדם לא נמצא", "Human Not Found")}</p>
    <p class="t-langs">${(["he", "en"] as Lang[]).map((l) => `<button data-lang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}>${l === "he" ? "עברית" : "English"}</button>`).join("")}</p>
  </header>

  ${world ? `<section class="t-hero t-dark" aria-labelledby="hero">
    <p class="t-hero__number" dir="ltr" id="hero-n">${num(world.value)}</p>
    <h1 class="t-hero__text" id="hero">${t(`בני אדם חיים בעבדות מודרנית בעולם (אומדן לשנת ${world.year}).`, `people live in modern slavery worldwide (estimate for ${world.year}).`)}</h1>
    <canvas class="t-field" id="field" role="img" aria-label="${t("שדה של נקודות: כל נקודה היא 10,000 בני אדם", "A field of dots: each dot is 10,000 people")}"></canvas>
    <p class="t-small">${t(`כל נקודה: ${num(DOT)} בני אדם. לחצו כדי לראות כמה מהם:`, `Each dot: ${num(DOT)} people. Press to see how many of them:`)}</p>
    <div class="t-filter" role="group" id="field-pick"></div>
    <p class="t-field__say" id="field-say" aria-live="polite"></p>
    ${srcLine(world.source)}${head ? srcLine(d.detected?.sources[0]) : ""}
  </section>` : `<h1 class="t-hero__text">${t("עדויות ונתונים", "Testimonies and data")}</h1>`}

  <section aria-labelledby="h-people">
    <h2 id="h-people">${t("העדויות", "Testimonies")}</h2>
    <p class="t-lead">${t("אנשים שבחרו לספר בפומבי, בשמם. הציטוטים מילה במילה מהמקור המקושר. הסרט היה בדיה; הם לא.", "People who chose to speak publicly, under their own names. The quotes are word for word from the linked source. The film was fiction; they are not.")}</p>
    <div class="t-tools">
      <label class="t-search"><span>${t("חיפוש לפי שם", "Search by name")}</span><input id="q" type="search" dir="ltr" autocomplete="off" /></label>
      <div class="t-filter" role="group" aria-label="${t("סינון לפי סוג", "Filter by type")}">
        ${["all", ...types].map((k) => `<button data-type="${k}"${k === filter ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${k === "all" ? t("הכול", "All") : typeName(k)}</button>`).join("")}
      </div>
      <p class="t-small" id="count" aria-live="polite"></p>
    </div>
    <div class="t-people" id="people"></div>
  </section>

  ${israelSection(d.israel)}

  <section aria-labelledby="h-data" class="t-dark">
    <h2 id="h-data">${t("הנתונים", "The data")}</h2>
    <div class="t-stats">
      ${profit ? stat(`$${num(profit / 1e9)}${t(" מיליארד", " billion")}`, t("רווחים לא חוקיים מעבודת כפייה, בשנה.", "illegal profits from forced labour, per year."), srcLine(world?.related?.source)) : ""}
      ${head ? stat(num(head.total), t(`נפגעי סחר שזוהו בידי רשויות ב־${head.countries} מדינות, ${head.year}.`, `trafficking victims detected by authorities in ${head.countries} countries, ${head.year}.`), srcLine(d.detected?.sources[0])) : ""}
      ${newsWhole ? stat(num(newsWhole.total), t(`כתבות על סחר בבני אדם ב־${newsWhole.hours} השעות שלפני קריאת הנתונים.`, `news articles about human trafficking in the ${newsWhole.hours} hours before the data was read.`), srcLine(newsWhole.sources?.[0] ?? { name: "GDELT" })) : ""}
    </div>

    ${us.length ? `<figure class="t-part"><h3>${t("ארצות הברית: מהאומדן ועד בית המשפט", "United States: from the estimate to the courtroom")}</h3>
      <p class="t-small">${t(`כל נקודה: ${num(US_DOT)}. אותו קנה מידה בכל השורות.`, `Each dot: ${num(US_DOT)}. The same scale in every row.`)}</p>
      <div class="t-rows" data-dots>${us.map((s) => `<div class="t-row"><p class="t-row__n" dir="ltr">${num(s.value)}</p>
        <p class="t-row__t">${e(usName(s))} · ${e(s.period.replace("FY", t("שנת הכספים ", "FY ")))}</p>
        ${dots(s.value, US_DOT, s.stage === "estimated")}</div>`).join("")}</div>
      <figcaption>${t("חמישה מספרים באותו קנה מידה. הם באים ממקורות, שנים ושיטות ספירה שונים, ולא סופרים אותו דבר (אנשים, חקירות, תיקים). זו השוואה של סדרי גודל, לא מעקב אחרי אותם אנשים.", "Five numbers at one scale. They come from different sources, years and counting methods, and do not count the same thing (people, investigations, cases). This compares orders of magnitude; it does not follow the same people.")}</figcaption>
      <p class="t-src">${t("מקורות", "Sources")}: ${usSources.map((s) => `<a href="${e(s.source_url)}" target="_blank" rel="noopener" dir="ltr">${e(s.source_name)}</a>`).join(" · ")}</p></figure>` : ""}

    ${years.length ? `<figure class="t-part"><h3>${t("נפגעי סחר שזוהו בעולם, לפי שנה", "Detected trafficking victims worldwide, by year")}</h3>
      <div id="line"></div>
      <figcaption>${t("כמה אנשים רשויות המדינות זיהו כנפגעי סחר בכל שנה. זה מה שנמצא, לא מה שקיים: המספר תלוי גם בכמה מדינות דיווחו.", "How many people national authorities identified as trafficking victims each year. This is what was found, not what exists: the number also depends on how many countries reported.")}
        ${partial.length ? t(` עיגול ריק: שנה שרק מעט מדינות דיווחו עליה עד כה (${partial.map((p) => `${p.year}: ${p.countries}`).join(", ")}).`, ` Hollow circle: a year only a few countries have reported so far (${partial.map((p) => `${p.year}: ${p.countries}`).join(", ")}).`) : ""}</figcaption>
      ${srcLine(d.detected?.sources[0])}
      ${table([t("שנה", "Year"), t("זוהו", "Detected"), t("מדינות שדיווחו", "Countries reporting")], years.map((p) => [String(p.year), p.total, p.countries]))}</figure>` : ""}

    ${top.length ? `<figure class="t-part"><h3>${t(`עשר המדינות שזיהו הכי הרבה נפגעים, ${head!.year}`, `The ten countries that detected the most victims, ${head!.year}`)}</h3>
      <p class="t-small">${t(`כל נקודה: ${num(COUNTRY_DOT)} בני אדם.`, `Each dot: ${num(COUNTRY_DOT)} people.`)}</p>
      <div class="t-rows t-rows--list" data-dots>${top.map((c) => `<div class="t-row"><p class="t-row__n" dir="ltr">${num(c.headlineYearValue!.value)}</p>
        <p class="t-row__t">${e(countryName(c.iso3, lang, c.country))}</p>
        ${dots(c.headlineYearValue!.value, COUNTRY_DOT)}</div>`).join("")}</div>
      <figcaption>${t("מדינה שמזהה הרבה היא לא בהכרח מדינה שיש בה יותר סחר; לפעמים היא פשוט מחפשת יותר.", "A country that detects many is not necessarily a country with more trafficking; sometimes it simply looks harder.")}</figcaption>
      ${srcLine(d.detected?.sources[0])}</figure>` : ""}
  </section>

  <section aria-labelledby="h-help">
    <h2 id="h-help">${t("עזרה ומידע נוסף", "Get help / learn more")}</h2>
    <ul class="t-links">
      <li><a href="https://humantraffickinghotline.org/" target="_blank" rel="noopener">National Human Trafficking Hotline</a><span>${t("ארה״ב. קו חם, 24 שעות ביממה.", "United States. A hotline, 24 hours a day.")}</span></li>
      <li><a href="https://www.kavlaoved.org.il/" target="_blank" rel="noopener">${t("קו לעובד", "Kav LaOved (Worker's Hotline)")}</a><span>${t("ישראל. זכויות עובדים, כולל מהגרי עבודה.", "Israel. Workers' rights, including migrant workers.")}</span></li>
      <li><a href="https://hotline.org.il/" target="_blank" rel="noopener">${t("המוקד לפליטים ולמהגרים", "Hotline for Refugees and Migrants")}</a><span>${t("ישראל. זכויות של פליטים ומהגרים.", "Israel. The rights of refugees and migrants.")}</span></li>
      <li><a href="https://www.ilo.org/topics/forced-labour-modern-slavery-and-trafficking-persons" target="_blank" rel="noopener">ILO</a><span>${t("ארגון העבודה הבינלאומי: האומדנים העולמיים.", "International Labour Organization: the global estimates.")}</span></li>
      <li><a href="https://www.walkfree.org/global-slavery-index/" target="_blank" rel="noopener">Walk Free · Global Slavery Index</a><span>${t("אומדנים לפי מדינה.", "Estimates by country.")}</span></li>
      <li><a href="https://www.ctdatacollaborative.org/" target="_blank" rel="noopener">CTDC</a><span>${t("מאגר הנתונים הפתוח על נפגעי סחר שזוהו.", "The open dataset on identified victims of trafficking.")}</span></li>
    </ul>
    ${__STATIC_DATA__ ? `<p class="t-app"><a href="${e(partUrl("art", lang))}">${t("החלק הבא: היצירה (קול חזק והבהובים)", "Next part: the data piece (loud sound and flicker)")}</a></p>
    <p class="t-app t-app--quiet"><a href="${e(partUrl("film", lang))}">${t("עוד לא ראיתם? הסרט, כ־8 דקות", "Not seen it yet? The film, about 8 minutes")}</a></p>` : ""}
    <p class="t-app"><a href="${e(`${import.meta.env.BASE_URL}app/?lang=${lang}${hash}`)}">${t("האפליקציה של ההקרנה: הבחירות שלך ו־HelpHub", "The screening's app: your choices and HelpHub")}</a></p>
  </section>`;

  listPeople();
  const israel = document.querySelector<HTMLElement>('section[aria-labelledby="h-il"]');
  if (israel) israelInteract(israel);
  if (world) field(world, head ?? null);
  for (const group of app.querySelectorAll<HTMLElement>("[data-dots]")) drawDots(group);
  const line = document.getElementById("line");
  if (line) {
    lineChart(line, years);
    let last = line.clientWidth;
    new ResizeObserver(() => { if (line.clientWidth !== last) { last = line.clientWidth; lineChart(line, years); } }).observe(line);
  }
  for (const el of app.querySelectorAll<HTMLElement>("[data-lang]")) el.addEventListener("click", () => setLang(el.dataset.lang as Lang));
  for (const el of app.querySelectorAll<HTMLElement>("[data-type]")) el.addEventListener("click", () => {
    filter = el.dataset.type!;
    for (const other of app.querySelectorAll<HTMLElement>("[data-type]")) other.setAttribute("aria-pressed", String(other === el));
    listPeople();
  });
  byId<HTMLInputElement>("q").addEventListener("input", (event) => { query = (event.target as HTMLInputElement).value; listPeople(); });
}

void load().then(render);
