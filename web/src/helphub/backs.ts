import { CTDC_2026, CTDC_HARM_2026, DOL_2024, ILO_2022 } from "../data/facts";
import { escapeHtml as e } from "../ui/dom";
import { lang } from "../ui/lang";

/**
 * The back of HelpHub. After the film the app can be turned over: hold any listing (or tap its small
 * 404 mark) and it flips to the real thing behind it. Every figure here is read from the data files
 * or from facts.ts, with its source and year on the back itself; nothing is typed in by hand.
 *  - a worker: her listing is fiction (and says so); her tag and her country are not (CTDC)
 *  - a review: a real federal forced-labour case, from the DOJ press releases (/api/cases)
 *  - a category: what is really known about that kind of work (CTDC, DOL, ILO)
 *  - the promo and the arrivals: who is at risk, and where people come from (ILO, CTDC)
 */
declare const __STATIC_DATA__: boolean;
const t = (he: string, en: string) => (lang === "en" ? en : he);
const num = (n: number) => Math.round(n).toLocaleString("en-US");
const pct = (part: number, whole: number) => Math.round((part / whole) * 100);

interface Case { url: string; title: string; date: string; stage: string | null; type: string | null; district: string | null; sentence: { text: string } | null }
interface Origins { origins: { iso3: string; count: number }[]; flows: { from: string; to: string; count: number }[]; records: number; years: [number, number]; source: { name: string } }
let cases: Case[] = [];
let casesFrom = "";
let origins: Origins | null = null;
let marriage: { value: number; year: number } | null = null;

const get = async <T>(url: string): Promise<T | null> => { try { const r = await fetch(url); return r.ok ? ((await r.json()) as T) : null; } catch { return null; } };
let loading: Promise<void> | null = null;
/** Read the cases and the origins once. On the public site they come from the snapshot saved at build time. */
export function loadBacks(): Promise<void> {
  const at = (file: string, api: string) => (__STATIC_DATA__ ? `${import.meta.env.BASE_URL}data/${file}.json` : api);
  loading ??= (async () => {
    const [c, o, f] = await Promise.all([get<{ cases: Case[]; backfillSince?: string }>(at("cases", "/api/cases?limit=2000")), get<Origins>(at("origins", "/api/origins")),
      get<{ stages: { id: string; year: number; breakdown?: { forcedMarriage?: number } }[] }>(at("funnel", "/api/funnel"))]);
    origins = o;
    const est = f?.stages.find((s) => s.id === "estimated");
    marriage = est?.breakdown?.forcedMarriage ? { value: est.breakdown.forcedMarriage, year: est.year } : null;
    casesFrom = c?.backfillSince ?? "";
    // forced-labour cases that reached a plea, a conviction or a sentence; nothing about children or sexual violence, for a school audience
    const seen = new Set<string>();
    cases = (c?.cases ?? []).filter((x) => x.type === "labor" && (x.stage === "sentenced" || x.stage === "convicted" || x.stage === "pleaded")
      && !/minor|girl|boy|child|sex|rap|murder|kill/i.test(x.title) && !seen.has(x.title) && seen.add(x.title));
  })();
  return loading;
}

const COUNTRY: Record<string, [string, string]> = {
  PHL: ["הפיליפינים", "the Philippines"], UKR: ["אוקראינה", "Ukraine"], NGA: ["ניגריה", "Nigeria"], VNM: ["וייטנאם", "Vietnam"],
  MEX: ["מקסיקו", "Mexico"], MDA: ["מולדובה", "Moldova"], USA: ["ארצות הברית", "the United States"], RUS: ["רוסיה", "Russia"],
};
const country = (iso: string) => { const c = COUNTRY[iso]; return c ? t(c[0], c[1]) : iso; };
const ctdcSource = () => `${CTDC_2026.source}, ${CTDC_2026.years}. ${t("רשומות סינתטיות שנבנו מרשומות אמיתיות של קורבנות שזוהו.", "Synthetic records built from real records of identified victims.")}`;
const ctdcMeans = (n: number) => `${num(n)} ${t("מתוך", "of")} ${num(CTDC_2026.meansRecorded)} (${pct(n, CTDC_2026.meansRecorded)}%)`;

/** what one person's country looks like in the records: how many, and where most of them were held */
function from(iso: string): string {
  const o = origins?.origins.find((x) => x.iso3 === iso);
  if (!o || !origins) return "";
  const to = origins.flows.filter((f) => f.from === iso).sort((a, b) => b.count - a.count)[0];
  return `<div class="h-back__fact"><b>${num(o.count)}</b><span>${t(`רשומות של קורבנות סחר שזוהו, אזרחי ${country(iso)}.`, `records of identified trafficking victims who are citizens of ${country(iso)}.`)}${to ? ` ${to.to === iso ? t(`הכי הרבה מהם הוחזקו בארצם (${num(to.count)}).`, `Most of them were held in their own country (${num(to.count)}).`) : t(`הכי הרבה מהם הוחזקו ב${country(to.to)} (${num(to.count)}).`, `Most of them were held in ${country(to.to)} (${num(to.count)}).`)}` : ""}</span></div>`;
}

const WORKER: Record<string, { iso: string; tag: [string, string]; fact: () => string }> = {
  maria: { iso: "PHL", tag: ["מסמכים באחסון", "documents in storage"], fact: () => `${ctdcMeans(CTDC_HARM_2026.documents)} ${t("מהקורבנות שזוהו: לקחו להם את המסמכים.", "identified victims had their documents taken.")}` },
  olena: { iso: "UKR", tag: ["לא דוברת אנגלית", "doesn't speak English"], fact: () => `${ctdcMeans(CTDC_HARM_2026.threats)} ${t("מהקורבנות שזוהו: אוימו.", "identified victims were threatened.")}` },
  blessing: { iso: "NGA", tag: ["חוב גיוס פתוח", "open recruitment debt"], fact: () => `${ctdcMeans(CTDC_HARM_2026.debt)} ${t("מהקורבנות שזוהו: הוחזקו בחוב שנוכה מהשכר.", "identified victims were held by a debt taken from their pay.")}` },
  thuy: { iso: "VNM", tag: ["לא מכירה אף אחד", "doesn't know anyone"], fact: () => t(`${CTDC_2026.recruitedByCloseCirclePct}% מהקורבנות שזוהו גויסו דווקא על ידי מישהו קרוב: משפחה, בן או בת זוג, חבר.`, `${CTDC_2026.recruitedByCloseCirclePct}% of identified victims were recruited by someone close: family, a partner, a friend.`) },
  jose: { iso: "MEX", tag: ["שעות נוספות כלולות", "overtime included"], fact: () => `${ctdcMeans(CTDC_HARM_2026.hours)} ${t("מהקורבנות שזוהו: הועבדו שעות מופרזות.", "identified victims were made to work excessive hours.")}` },
};

const CATEGORY: Record<string, () => { fact: string; source: string } | null> = {
  clean: () => ({ fact: `${ctdcMeans(CTDC_HARM_2026.hours)} ${t("מהקורבנות שזוהו הועבדו שעות מופרזות.", "identified victims were made to work excessive hours.")}`, source: ctdcSource() }),
  elder: () => ({ fact: `${ctdcMeans(CTDC_HARM_2026.deniedNeeds)} ${t("מהקורבנות שזוהו נמנעו מהם אוכל, שינה או טיפול רפואי.", "identified victims were denied food, sleep or medical care.")}`, source: ctdcSource() }),
  baby: () => ({ fact: t(`${num(ILO_2022.childrenInForcedLabour)} ילדות וילדים בעבודת כפייה. כמעט אחד מכל ${ILO_2022.childrenInForcedLabourOneIn}.`, `${num(ILO_2022.childrenInForcedLabour)} children in forced labour. Almost one in ${ILO_2022.childrenInForcedLabourOneIn}.`), source: ILO_2022.source }),
  build: () => ({ fact: `${ctdcMeans(CTDC_HARM_2026.threats)} ${t("מהקורבנות שזוהו אוימו.", "identified victims were threatened.")}`, source: ctdcSource() }),
  farm: () => ({ fact: t(`קפה מברזיל ומחוף השנהב, וקקאו מחוף השנהב ומניגריה: ברשימה של סחורות שמיוצרות בעבודת כפייה.`, `Coffee from Brazil and Côte d'Ivoire, and cocoa from Côte d'Ivoire and Nigeria, are on the list of goods made with forced labour.`), source: DOL_2024.source }),
  fish: () => ({ fact: t(`דגים מ־${DOL_2024.fish.forced.length} מדינות נמצאים ברשימה של סחורות שמיוצרות בעבודת כפייה.`, `Fish from ${DOL_2024.fish.forced.length} countries are on the list of goods made with forced labour.`), source: DOL_2024.source }),
  factory: () => ({ fact: t(`בגדים מ־${DOL_2024.garments.forced.length} מדינות, ומוצרי אלקטרוניקה מ־${DOL_2024.electronics.forced.length}, נמצאים ברשימה של סחורות שמיוצרות בעבודת כפייה.`, `Garments from ${DOL_2024.garments.forced.length} countries, and electronics from ${DOL_2024.electronics.forced.length}, are on the list of goods made with forced labour.`), source: DOL_2024.source }),
  rings: () => null,
};

export type Back = { title: string; body: string; source: string; link?: { href: string; label: string } };

/** The back of one thing in the app, or null when the data for it could not be read. */
export function backOf(what: string, extra: { name?: string } = {}): Back | null {
  const [kind, arg = ""] = what.split(":");
  if (kind === "worker") {
    const w = WORKER[arg];
    if (!w) return null;
    return {
      title: t(`${extra.name ?? ""} אינה אדם אמיתי.`, `${extra.name ?? ""} is not a real person.`).trim(),
      body: `<p class="h-back__lead">${t(`התמונה נוצרה, והשם בדוי. התגית ״${w.tag[0]}״ לקוחה מהמציאות:`, `The picture was generated and the name made up. The tag "${w.tag[1]}" comes from reality:`)}</p>
        <div class="h-back__fact"><span>${w.fact()}</span></div>${from(w.iso)}`,
      source: ctdcSource(),
    };
  }
  if (kind === "review") {
    const c = cases[Number(arg) % Math.max(1, cases.length)];
    if (!c) return null;
    const stage = { sentenced: t("נגזר הדין", "sentenced"), convicted: t("הורשעו", "convicted"), pleaded: t("הודו באשמה", "pleaded guilty") }[c.stage ?? ""] ?? "";
    return {
      title: t("הביקורת בדויה. התיק אמיתי.", "The review is made up. The case is real."),
      body: `<p class="h-back__lead">${t("תיק פדרלי של עבודת כפייה בארצות הברית:", "A federal forced-labour case in the United States:")}</p>
        <div class="h-back__fact"><b dir="ltr">${e(c.date)}</b><span>${e(c.district ?? "")}${stage ? ` · ${stage}` : ""}${c.sentence?.text ? ` · ${e(c.sentence.text)}` : ""}</span></div>
        <p class="h-back__quote" dir="ltr" lang="en">${e(c.title)}</p>`,
      source: t(`הודעות לעיתונות של משרד המשפטים האמריקאי${casesFrom ? `, מאז ${casesFrom}` : ""}. ${num(cases.length)} תיקי עבודת כפייה שהגיעו להודאה, הרשעה או גזר דין.`, `US Department of Justice press releases${casesFrom ? `, since ${casesFrom}` : ""}. ${num(cases.length)} forced-labour cases that reached a plea, conviction or sentence.`),
      link: { href: c.url, label: t("ההודעה המלאה (באנגלית)", "The full release") },
    };
  }
  if (kind === "cat") {
    if (arg === "rings") {
      if (!marriage) return null;
      return { title: t("״שידוכים״", "\"Matchmaking\""), body: `<div class="h-back__fact"><b>${num(marriage.value)}</b><span>${t(`בני אדם חיים בנישואי כפייה (אומדן לשנת ${marriage.year}).`, `people live in forced marriage (estimate for ${marriage.year}).`)}</span></div>`, source: ILO_2022.source };
    }
    const c = CATEGORY[arg]?.();
    return c ? { title: t("מאחורי הקטגוריה", "Behind the category"), body: `<div class="h-back__fact"><span>${c.fact}</span></div>`, source: c.source } : null;
  }
  if (kind === "promo") {
    return { title: t("״מכל אזורי המשבר״", "\"From every crisis zone\""), body: `<div class="h-back__fact"><b>×${ILO_2022.migrantRiskTimes}</b><span>${t("מהגרי עבודה נמצאים בעבודת כפייה פי שלושה ויותר ממי שאינם מהגרים.", "Migrant workers are more than three times as likely to be in forced labour as other workers.")}</span></div>`, source: ILO_2022.source };
  }
  if (kind === "arrived") {
    const iso = arg === "ion" ? "MDA" : "VNM";
    const body = from(iso);
    return body ? { title: t("״הגיעו היום״", "\"Arrived today\""), body, source: ctdcSource() } : null;
  }
  return null;
}
