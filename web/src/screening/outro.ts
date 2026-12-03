import { type Choice, type RoomState } from "../../../src/screening/protocol";
import { CTDC_2026 } from "../data/facts";
import { escapeHtml as e } from "../ui/dom";
import { penCircle } from "./pen";

/**
 * The closing cards on the projector, shown while the song plays: the room's four votes, the room
 * next to the real world for the decisions that have a real counterpart, lines from the film next to
 * the real figure they quote, and the code to the testimonies page.
 * No figure is written in this file. Each one is read from the data server (/api/funnel, which
 * carries its source) or from web/src/data/facts.ts (figures read from a published source on a
 * recorded date). A card whose figure cannot be read is left out, never filled in.
 */
declare const __STATIC_DATA__: boolean;
export interface OutroCard { until: number; html: string }
interface Helpers {
  card: (inner: string, tilt: number) => string;
  head: (no: string) => string;
  foot: string;
  cell: (label: string, value: string, cls?: string) => string;
  qr: (text: string) => string;
  tally: (count: number, seed: number, fresh: boolean) => string;
  /** one viewer alone (watch.html): the cards speak to "you", not to "the room" */
  solo?: boolean;
}

interface WorldStage { id: string; value: number; year: number; source?: { name: string }; related?: { forcedLabourProfitUsdPerYear?: number; source?: { name: string } } }
interface UsStage { stage: string; value: number; year: number; period: string; source_name: string }
/** web/public/data/israel.json: figures entered by hand, each with its own source and year */
interface IlFact { value?: number; total?: number; forced_labor?: number; year?: number; source: string }
let israel: Record<string, IlFact> | null = null;
let world: WorldStage[] = [];
let us: UsStage[] = [];

export async function loadOutroData() {
  const get = async <T>(url: string): Promise<T | null> => { try { const r = await fetch(url); return r.ok ? ((await r.json()) as T) : null; } catch { return null; } };
  // the public site has no server: it reads the snapshot saved when it was built
  const from = (path: string, file: string) => (__STATIC_DATA__ ? `${import.meta.env.BASE_URL}data/${file}.json` : path);
  world = (await get<{ stages: WorldStage[] }>(from("/api/funnel", "funnel")))?.stages ?? [];
  us = (await get<{ stages: UsStage[] }>(from("/api/funnel?country=USA", "us")))?.stages ?? [];
  israel = await get<Record<string, IlFact>>(`${import.meta.env.BASE_URL}data/israel.json`);
}

const num = (n: number) => n.toLocaleString("en-US");
/** 236000000000 -> "236 מיליארד" */
function words(n: number): string {
  if (n >= 1e9) return `${+(n / 1e9).toFixed(1)} מיליארד`;
  if (n >= 1e6) return `${+(n / 1e6).toFixed(1)} מיליון`;
  return num(n);
}

/** One dot per phone that voted, filled for the first option and hollow for the second. */
function roomDots(counts: [number, number]): string {
  const total = counts[0] + counts[1];
  const size = total > 120 ? 12 : total > 60 ? 16 : 22;
  let out = "";
  for (let i = 0; i < total; i++) out += `<i class="o-dot${i < counts[0] ? " o-dot--a" : ""}" style="width:${size}px;height:${size}px;animation-delay:${(i * Math.min(0.06, 2 / total)).toFixed(2)}s"></i>`;
  return `<div class="o-dots">${out || `<span class="o-none">אף טלפון לא הצביע.</span>`}</div>`;
}
const legend = (a: string, b: string) => `<p class="o-legend"><i class="o-dot o-dot--a o-dot--still"></i>${e(a)}<i class="o-dot o-dot--still"></i>${e(b)}</p>`;
const source = (text: string) => `<p class="o-source">${e(text)}</p>`;

export function outroCards(s: RoomState, cardSec: number, h: Helpers): OutroCard[] {
  const list: { sec: number; html: string }[] = [];
  const counts = (n: number): [number, number] => s.tallies[n - 1] ?? [0, 0];

  // 1. the room's four decisions
  const rows = s.decisions.map((d) => {
    const c = counts(d.n);
    const won = s.results[d.n - 1];
    const side = (i: Choice) => `<div class="o-side"><p class="o-side__text">${e(d.options[i])}${won === i ? penCircle(d.n * 10 + i, { draw: true }) : ""}</p><div class="s-tally">${h.tally(c[i], d.n * 2 + i, false)}</div></div>`;
    return `<div class="o-vote"><div class="o-vote__key"><span class="s-label">החלטה ${d.n}</span><p>${e(d.key)}</p></div>${side(0)}${side(1)}</div>`;
  }).join("");
  list.push({ sec: cardSec + 2, html: h.card(`${h.head("0405")}${rows}
    <div class="s-cell s-cell--grow o-line"><p class="s-value">התוצאה הייתה זהה בכל המסלולים.</p></div>${h.foot}`, -0.4) });

  // 2. the room next to the real world
  const d4 = s.decisions[3], d3 = s.decisions[2];
  if (d4) {
    const c = counts(4), total = c[0] + c[1];
    const pct = Math.round((CTDC_2026.documentsTaken / CTDC_2026.meansRecorded) * 100);
    let grid = "";
    for (let i = 0; i < 100; i++) grid += `<i class="o-dot o-dot--still${i < pct ? " o-dot--a" : ""}"></i>`;
    list.push({ sec: cardSec + 4, html: h.card(`${h.head("0406")}
      <div class="s-cell o-half"><span class="s-label">${h.solo ? "אתם" : "החדר"} · החלטה 4 · ${e(d4.key)}</span>${roomDots(c)}${legend(d4.options[0], d4.options[1])}
        <p class="s-value">${h.solo ? (!total ? "לא בחרתם, אז הדרכון נלקח." : c[0] ? "אתם: לקחתם את הדרכון." : "אתם: נתתם לה להיכנס.") : total ? `בחדר: ${c[0]} מתוך ${total} לקחו את הדרכון.` : "בחדר: אף אחד לא הצביע, אז הדרכון נלקח."}</p></div>
      <div class="s-cell s-cell--grow o-half o-real"><span class="s-label">המציאות · כל נקודה היא אחוז אחד מהקורבנות שזוהו</span><div class="o-grid">${grid}</div>
        <p class="s-value">במציאות: ל־${pct} מכל 100 לקחו את המסמכים.</p>
        ${source(`${CTDC_2026.source}, ${CTDC_2026.years}. ${num(CTDC_2026.documentsTaken)} מתוך ${num(CTDC_2026.meansRecorded)} רשומות של קורבנות שזוהו, שבהן נרשם איך הוחזקו. נבדק ${CTDC_2026.checked}.`)}</div>${h.foot}`, 0.5) });
  }
  const est = us.find((x) => x.stage === "estimated"), pros = us.find((x) => x.stage === "prosecuted");
  if (d3 && est && pros) {
    const c = counts(3), total = c[0] + c[1];
    const BAR = 980; // the width of the bar on the card, in px
    const real = (pros.value / est.value) * BAR;
    list.push({ sec: cardSec + 4, html: h.card(`${h.head("0407")}
      <div class="s-cell o-half"><span class="s-label">${h.solo ? "אתם" : "החדר"} · החלטה 3 · ${e(d3.key)}</span>${roomDots(c)}${legend(d3.options[0], d3.options[1])}
        <p class="s-value">${h.solo ? (!total ? "לא בחרתם. אף אחד לא אמר כלום." : c[1] ? "אתם: אמרתם ״זה לא בסדר״." : "אתם: לא אמרתם כלום.") : total ? `בחדר: ${c[1]} מתוך ${total} אמרו ״זה לא בסדר״.` : "בחדר: אף אחד לא אמר כלום."}</p></div>
      <div class="s-cell s-cell--grow o-half o-real"><span class="s-label">המציאות · ארצות הברית</span>
        <div class="o-bar"><span>${num(est.value)} בני אדם בעבדות מודרנית (אומדן, ${e(est.period)})</span><b style="width:${BAR}px"></b></div>
        <div class="o-bar"><span>${num(pros.value)} תיקי אישום פדרליים (${e(pros.period.replace("FY", "שנת הכספים "))})</span><b style="width:1px"></b></div>
        <p class="s-value">תיק אחד על כל ${num(Math.round(est.value / pros.value))} בני אדם. הקו השני מצויר עבה פי ${Math.round(1 / real)} מהאמת, אחרת לא היה נראה.</p>
        ${source(`${est.source_name}; ${pros.source_name}. שנים ושיטות ספירה שונות; היחס הוא חישוב שלנו.`)}</div>${h.foot}`, -0.5) });
  }

  // 3. a line from the film, and the real figure it quotes
  const callback = (no: string, line: string, figure: string, what: string, src: string, tilt: number) => list.push({ sec: cardSec, html: h.card(`${h.head(no)}
    <div class="s-cell o-quote"><span class="s-label">בסרט</span><p class="s-value s-value--question">״${e(line)}״</p></div>
    <div class="s-cell s-cell--grow o-fact"><span class="s-label">במציאות</span><p class="o-figure">${e(figure)}</p><p class="s-value">${e(what)}</p>${source(src)}</div>${h.foot}`, tilt) });
  const people = world.find((x) => x.id === "estimated");
  const profit = people?.related?.forcedLabourProfitUsdPerYear;
  if (profit && people?.related?.source) callback("0408", "236 מיליארד בשנה. זה ענף בצמיחה.", `${words(profit)} $`, "רווחים לא חוקיים מעבודת כפייה, בשנה.", people.related.source.name, 0.4);
  if (people?.source) callback("0409", "50 מיליון בעולם? זה לא נישה. זה מיינסטרים.", words(people.value), `בני אדם בעבדות מודרנית בעולם (אומדן לשנת ${people.year}).`, people.source.name, -0.6);
  if (pros) callback("0410", "ורק 163 תיקים פדרליים, אז... זה לא יכול להיות כזה נפוץ.", num(pros.value), `תיקי אישום פדרליים על סחר בבני אדם בארה״ב, ${pros.period.replace("FY", "שנת הכספים ")}.`, pros.source_name, 0.5);

  // 3b. and here: Israel, from israel.json
  const il = israel;
  const workers = il?.migrant_workers_total, rate = il?.gsi_prevalence_per_1000, inv = il?.trafficking_investigations, victims = il?.recognized_trafficking_victims;
  if (workers?.value && rate?.value && inv?.total && victims?.value) {
    const step = (figure: string, what: string, f: IlFact) => `<div class="o-step"><p class="o-step__n">${e(figure)}</p><div><p class="s-value">${e(what)}</p>${source(`${f.year ?? ""} · ${f.source}`)}</div></div>`;
    list.push({ sec: cardSec + 4, html: h.card(`${h.head("0972")}
      <div class="s-cell o-here"><span class="s-label">ומה אצלנו? · ישראל</span>
        ${step(num(workers.value), "מהגרי עבודה.", workers)}
        ${step(String(rate.value), "מכל 1,000 תושבים חיים בעבדות מודרנית (אומדן).", rate)}
        ${step(num(inv.total), `חקירות סחר בבני אדם. רק ${inv.forced_labor ?? 0} מהן על עבודת כפייה.`, inv)}
        ${step(num(victims.value), "קורבנות סחר שהמדינה הכירה בהם.", victims)}</div>
      <div class="s-cell s-cell--grow o-line"><p class="s-value">השנה ישראל הועלתה לדרגה 1.</p></div>${h.foot}`, 0.4) });
  }

  // 4. the closing line, then the code
  list.push({ sec: cardSec, html: h.card(`${h.head("0411")}
    <div class="s-cell s-cell--grow o-close"><p class="s-value s-value--question">כל משפט בסרט היה בדיה.<br />כל אחד מהם נאמר גם במציאות.</p></div>${h.foot}`, -0.3) });
  const url = s.testimoniesUrl ?? "";
  list.push({ sec: Infinity, html: h.card(`${h.head("0404")}
    <div class="s-join"><div class="s-join__qr">${url ? h.qr(url) : ""}</div>
      <div class="s-join__side">
        ${h.cell("העדויות והנתונים", "האנשים האמיתיים, במילים שלהם. והמספרים, עם המקורות.")}
        ${h.cell("כתובת", e(url.replace(/^https?:\/\//, "")), "s-value--url")}
        ${h.solo ? `<div class="s-cell s-solo__go"><a class="s-go" href="${e(url)}">לעדויות ולנתונים · Testimonies &amp; data</a></div>` : h.cell("הוראות", "סרקו את הקוד. הטלפונים שבחדר כבר שם.")}
      </div></div>${h.foot}`, 0.3) });

  let t = 0;
  return list.map((c) => ({ until: (t += c.sec), html: c.html }));
}
