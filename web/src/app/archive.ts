import { escapeHtml as e } from "../ui/dom";
import { lang } from "../ui/lang";
import { countryName } from "../testimonies/iso";

/**
 * The archive behind the 404: the real records the piece is built on, to dig through for as long as
 * one likes. Two drawers:
 *  - cases: every US Department of Justice press release on a trafficking case that the data server
 *    collected (/api/cases), searchable, and filtered by kind, by how far the case got, and by year.
 *    The summary line (how many, how many sentenced, the middle sentence) is counted here, from the
 *    filtered list, and says so.
 *  - routes: where identified victims came from and where they were held (CTDC, /api/origins).
 *  - countries: one country at a time: the Global Slavery Index estimate (Walk Free, gsi2023.json),
 *    the victims its authorities identified (UNODC, /api/detected), and the CTDC records.
 * Nothing is typed in by hand. Headlines that describe violence in detail are not shown (the record
 * and its link are); the piece is shown to school classes.
 */
declare const __STATIC_DATA__: boolean;
const t = (he: string, en: string) => (lang === "en" ? en : he);
const num = (n: number) => n.toLocaleString("en-US");

interface Case { url: string; title: string; date: string; stage: string | null; type: string | null; district: string | null; sentence: { text: string; months: number | null; life: boolean } | null }
interface Flow { from: string; to: string; count: number }
interface Origins { flows: Flow[]; origins: { iso3: string; count: number }[]; destinations: { iso3: string; count: number }[]; records: number; years: [number, number]; source: { name: string }; caveats?: string[] }
export interface Gsi { country: string; iso3: string; region: string; population: number; prevalencePer1000: number | null; estimatedPeople: number | null }
interface Point { year: number; value: number | null; suppressed: boolean }
export interface Detected { iso3: string; country: string; latest: Point | null; timeSeries: Point[]; byPurpose: Record<string, Point[]> }
let gsi: Gsi[] = [], gsiSource: { name: string; credit: string; year: number; referenceYear: number } | null = null, detected = new Map<string, Detected>();

let cases: Case[] = [], since = "", origins: Origins | null = null, ready: Promise<void> | null = null;
const get = async <T>(url: string): Promise<T | null> => { try { const r = await fetch(url); return r.ok ? ((await r.json()) as T) : null; } catch { return null; } };
export function loadArchive(): Promise<void> {
  const at = (file: string, api: string) => (__STATIC_DATA__ ? `${import.meta.env.BASE_URL}data/${file}.json` : api);
  ready ??= (async () => {
    const [c, o, g, d] = await Promise.all([get<{ cases: Case[]; backfillSince?: string }>(at("cases", "/api/cases?limit=2000")), get<Origins>(at("origins", "/api/origins")),
      get<{ source: { name: string; credit: string; year: number; referenceYear: number }; countries: Gsi[] }>(`${import.meta.env.BASE_URL}data/gsi2023.json`), get<{ countries: Detected[] }>(at("detected", "/api/detected"))]);
    gsi = g?.countries ?? []; gsiSource = g?.source ?? null;
    detected = new Map((d?.countries ?? []).map((x) => [x.iso3, x]));
    const seen = new Set<string>();
    cases = (c?.cases ?? []).filter((x) => x.type && !seen.has(x.url) && seen.add(x.url)).sort((a, b) => b.date.localeCompare(a.date));
    since = c?.backfillSince ?? "";
    origins = o;
  })();
  return ready;
}

const GRAPHIC = /\brap(e|ed|es|ing|ist)\b|murder|kill|tortur|pornograph|child sex|sexual(ly)? abus|molest|\bminor|\bgirls?\b|\bboys?\b/i;
const KIND: Record<string, [string, string]> = { labor: ["עבודת כפייה", "forced labour"], sex: ["סחר למין", "sex trafficking"], both: ["שניהם", "both"] };
const STAGE: Record<string, [string, string]> = { charged: ["כתב אישום", "charged"], pleaded: ["הודאה", "pleaded guilty"], convicted: ["הרשעה", "convicted"], sentenced: ["גזר דין", "sentenced"] };
const ISO: Record<string, [string, string]> = {
  UKR: ["אוקראינה", "Ukraine"], USA: ["ארה״ב", "USA"], MDA: ["מולדובה", "Moldova"], MEX: ["מקסיקו", "Mexico"], NGA: ["ניגריה", "Nigeria"], PHL: ["הפיליפינים", "Philippines"],
  VNM: ["וייטנאם", "Vietnam"], RUS: ["רוסיה", "Russia"], KHM: ["קמבודיה", "Cambodia"], IDN: ["אינדונזיה", "Indonesia"], BLR: ["בלארוס", "Belarus"], MMR: ["מיאנמר", "Myanmar"],
  BGD: ["בנגלדש", "Bangladesh"], BDI: ["בורונדי", "Burundi"], ROU: ["רומניה", "Romania"], UZB: ["אוזבקיסטן", "Uzbekistan"], KGZ: ["קירגיזסטן", "Kyrgyzstan"], CHN: ["סין", "China"],
  GTM: ["גואטמלה", "Guatemala"], LBY: ["לוב", "Libya"], MYS: ["מלזיה", "Malaysia"], LBN: ["לבנון", "Lebanon"], POL: ["פולין", "Poland"], TUR: ["טורקיה", "Turkey"], MLI: ["מאלי", "Mali"],
  SAU: ["ערב הסעודית", "Saudi Arabia"], KAZ: ["קזחסטן", "Kazakhstan"], IND: ["הודו", "India"], THA: ["תאילנד", "Thailand"], HTI: ["האיטי", "Haiti"], SLV: ["אל סלוודור", "El Salvador"], HND: ["הונדורס", "Honduras"],
};
export const country = (iso: string) => { const c = ISO[iso]; return c ? t(c[0], c[1]) : countryName(iso, lang, gsi.find((x) => x.iso3 === iso)?.country ?? iso); };
export const archiveData = () => ({ gsi, gsiSource, detected, origins });

// what the viewer has chosen; kept while the app is open
const state = { drawer: "cases" as "cases" | "routes" | "countries", q: "", kind: "", stage: "", year: "", shown: 30, place: "", cq: "", iso: "", many: 40 };
/** open the archive on one country (from a person's road) */
export function showCountry(iso: string) { state.drawer = "countries"; state.iso = iso; }

function filtered(): Case[] {
  const q = state.q.trim().toLowerCase();
  return cases.filter((c) => (!state.kind || c.type === state.kind) && (!state.stage || c.stage === state.stage) && (!state.year || c.date.startsWith(state.year))
    && (!q || c.title.toLowerCase().includes(q) || (c.district ?? "").toLowerCase().includes(q)));
}
const median = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };

function casesBody(): string {
  const list = filtered();
  const sentenced = list.filter((c) => c.stage === "sentenced");
  const months = sentenced.map((c) => c.sentence?.months).filter((m): m is number => typeof m === "number" && m > 0);
  const mid = median(months), life = sentenced.filter((c) => c.sentence?.life).length;
  const years = [...new Set(cases.map((c) => c.date.slice(0, 4)))].sort();
  const perYear = years.map((y) => [y, list.filter((c) => c.date.startsWith(y)).length] as const), most = Math.max(1, ...perYear.map(([, n]) => n));
  const chip = (key: "kind" | "stage", value: string, label: string) => `<button class="r-chip" data-set="${key}:${value}" aria-pressed="${state[key] === value}">${label}</button>`;
  const row = (c: Case) => {
    const hide = GRAPHIC.test(c.title);
    return `<li class="r-case"><p class="r-case__meta"><span dir="ltr">${e(c.date)}</span> · ${e(c.district ?? "")}</p>
      <p class="r-case__tags">${c.type ? `<b>${t(...KIND[c.type]!)}</b>` : ""}${c.stage ? ` · ${t(...STAGE[c.stage]!)}` : ""}${c.sentence?.life ? ` · ${t("מאסר עולם", "life")}` : c.sentence?.text ? ` · <span dir="ltr">${e(c.sentence.text)}</span>` : ""}</p>
      ${hide ? `<p class="r-case__hidden">${t("הכותרת מתארת אלימות, ולכן אינה מוצגת כאן.", "The headline describes violence, so it is not shown here.")}</p>` : `<p class="r-case__title" dir="ltr" lang="en">${e(c.title)}</p>`}
      <a class="r-case__link" href="${e(c.url)}" target="_blank" rel="noopener noreferrer">${t("ההודעה המלאה", "The full release")}</a></li>`;
  };
  return `<div class="r-tools">
      <label class="r-search"><span class="k-label">${t("חיפוש באנגלית: מדינה, עיר, מילה", "Search: state, city, word")}</span><input id="r-q" type="search" dir="ltr" enterkeyhint="search" autocomplete="off" value="${e(state.q)}" placeholder="Texas, farm, restaurant…" /></label>
      <div class="r-chips">${chip("kind", "", t("הכול", "all"))}${chip("kind", "labor", t(...KIND.labor!))}${chip("kind", "sex", t(...KIND.sex!))}${chip("kind", "both", t(...KIND.both!))}</div>
      <div class="r-chips">${chip("stage", "", t("כל שלב", "any stage"))}${Object.entries(STAGE).map(([k, v]) => chip("stage", k, t(...v))).join("")}</div>
      <div class="r-years" role="group" aria-label="${t("שנה", "Year")}">${perYear.map(([y, n]) => `<button class="r-year" data-set="year:${state.year === y ? "" : y}" aria-pressed="${state.year === y}"><i style="height:${Math.max(2, Math.round((n / most) * 46))}px"></i><span dir="ltr">${y}</span><small>${n}</small></button>`).join("")}</div>
    </div>
    <div class="r-sum"><p class="k-value">${num(list.length)} ${t("תיקים", "cases")}</p>
      <p class="a-plain">${num(sentenced.length)} ${t("עם גזר דין", "sentenced")}${mid ? t(`. העונש האמצעי: ${Math.round(mid)} חודשי מאסר`, `. The middle sentence: ${Math.round(mid)} months in prison`) : ""}${life ? t(`, ו־${life} מאסרי עולם`, `, and ${life} life sentences`) : ""}.</p>
      <p class="k-note">${t("ספירה שלנו, מתוך ההודעות שנאספו. לא כל תיק מגיע להודעה לעיתונות.", "Our count, of the releases collected. Not every case gets a press release.")}</p></div>
    <ol class="r-list">${list.slice(0, state.shown).map(row).join("")}</ol>
    ${list.length > state.shown ? `<button class="r-more" data-more>${t(`עוד ${Math.min(30, list.length - state.shown)} מתוך ${num(list.length - state.shown)}`, `${Math.min(30, list.length - state.shown)} more of ${num(list.length - state.shown)}`)}</button>` : ""}
    ${list.length ? "" : `<p class="a-plain r-none">${t("אין תיק שמתאים לחיפוש הזה.", "No case matches this search.")}</p>`}
    <p class="k-note r-src">${t(`משרד המשפטים האמריקאי, הודעות לעיתונות${since ? ` מאז ${since}` : ""}. סוג התיק והשלב זוהו אוטומטית מתוך ההודעה.`, `US Department of Justice press releases${since ? ` since ${since}` : ""}. The kind of case and its stage were read automatically from each release.`)}</p>`;
}

function routesBody(): string {
  if (!origins) return `<p class="a-plain">${t("לא הצלחנו לקרוא את הנתונים.", "The data could not be read.")}</p>`;
  const q = state.place.trim().toLowerCase();
  const match = (iso: string) => !q || iso.toLowerCase().includes(q) || country(iso).toLowerCase().includes(q);
  const list = origins.flows.filter((f) => match(f.from) || match(f.to)).sort((a, b) => b.count - a.count);
  const most = Math.max(1, ...origins.flows.map((f) => f.count));
  return `<div class="r-tools"><label class="r-search"><span class="k-label">${t("מדינה", "Country")}</span><input id="r-place" type="search" autocomplete="off" value="${e(state.place)}" placeholder="${t("למשל: מקסיקו", "e.g. Mexico")}" /></label></div>
    <div class="r-sum"><p class="a-plain">${t(`מאיפה באו קורבנות סחר שזוהו, ואיפה הוחזקו. ${num(origins.records)} רשומות, ${origins.years[0]}–${origins.years[1]}.`, `Where identified trafficking victims came from, and where they were held. ${num(origins.records)} records, ${origins.years[0]}–${origins.years[1]}.`)}</p></div>
    <ol class="r-list">${list.map((f) => `<li class="r-route"><p><b>${country(f.from)}</b> <span class="a-arrow" aria-hidden="true"></span> <b>${country(f.to)}</b>${f.from === f.to ? ` <small>${t("(בתוך המדינה)", "(at home)")}</small>` : ""}</p>
      <span class="r-route__bar"><i style="width:${Math.max(1, (f.count / most) * 100).toFixed(1)}%"></i></span><span class="r-route__n" dir="ltr">${num(f.count)}</span></li>`).join("")}</ol>
    ${list.length ? "" : `<p class="a-plain r-none">${t("אין מסלול כזה בין המסלולים הגדולים.", "No such route among the largest ones.")}</p>`}
    <p class="k-note r-src">${e(origins.source.name)}. ${t("הרשומות סינתטיות: נבנו מרשומות אמיתיות בשמירה על פרטיות. רק המסלולים הגדולים מוצגים.", "The records are synthetic: built from real records while protecting privacy. Only the largest routes are shown.")}</p>`;
}

// ---- countries
const REGION: Record<string, [string, string]> = { "Arab States": ["המדינות הערביות", "Arab States"], Africa: ["אפריקה", "Africa"], Americas: ["אמריקה", "Americas"], "Asia and the Pacific": ["אסיה והאוקיינוס השקט", "Asia and the Pacific"], "Europe and Central Asia": ["אירופה ומרכז אסיה", "Europe and Central Asia"] };
const per = (n: number | null) => (n === null ? "" : n.toFixed(1));
function countriesBody(): string {
  if (!gsi.length) return `<p class="a-plain">${t("לא הצלחנו לקרוא את הנתונים.", "The data could not be read.")}</p>`;
  if (state.iso) return countryBody(state.iso);
  const q = state.cq.trim().toLowerCase();
  const list = gsi.filter((c) => c.prevalencePer1000 !== null && (!q || c.country.toLowerCase().includes(q) || country(c.iso3).toLowerCase().includes(q) || c.iso3.toLowerCase() === q))
    .sort((a, b) => (b.prevalencePer1000 ?? 0) - (a.prevalencePer1000 ?? 0));
  const most = Math.max(1, ...gsi.map((c) => c.prevalencePer1000 ?? 0));
  return `<div class="r-tools"><label class="r-search"><span class="k-label">${t("חיפוש מדינה", "Find a country")}</span><input id="r-cq" type="search" autocomplete="off" value="${e(state.cq)}" placeholder="${t("למשל: סוריה", "e.g. Syria")}" /></label></div>
    <div class="r-sum"><p class="a-plain">${t("כמה מכל 1,000 תושבים חיים בעבדות מודרנית, לפי מדינה (אומדן). מהגבוה לנמוך. הקישו על מדינה.", "How many in every 1,000 people live in modern slavery, by country (estimate). Highest first. Tap a country.")}</p></div>
    <ol class="r-list">${list.slice(0, state.many).map((c) => `<li><button class="r-country" data-iso="${c.iso3}"><span class="r-country__name">${e(country(c.iso3))}</span>
      <span class="r-route__bar"><i style="width:${(((c.prevalencePer1000 ?? 0) / most) * 100).toFixed(1)}%"></i></span><span class="r-route__n" dir="ltr">${per(c.prevalencePer1000)}</span></button></li>`).join("")}</ol>
    ${list.length > state.many ? `<button class="r-more" data-more-countries>${t(`עוד ${num(list.length - state.many)} מדינות`, `${num(list.length - state.many)} more countries`)}</button>` : ""}
    ${list.length ? "" : `<p class="a-plain r-none">${t("לא נמצאה מדינה כזו באומדן.", "No such country in the estimate.")}</p>`}
    <p class="k-note r-src">${gsiSource ? e(gsiSource.credit) : ""}. ${t(`אומדן לשנת ${gsiSource?.referenceYear ?? ""}.`, `Estimate for ${gsiSource?.referenceYear ?? ""}.`)}</p>`;
}
function countryBody(iso: string): string {
  const g = gsi.find((c) => c.iso3 === iso), d = detected.get(iso);
  const name = country(iso);
  const series = (d?.timeSeries ?? []).slice(-12), top = Math.max(1, ...series.map((p) => p.value ?? 0));
  const latest = d?.latest ?? null;
  const ratio = g?.estimatedPeople && latest?.value ? Math.round(g.estimatedPeople / latest.value) : null;
  const purposes: [string, string, string][] = [["forcedLabour", "עבודת כפייה", "forced labour"], ["sexualExploitation", "ניצול מיני", "sexual exploitation"], ["otherPurposes", "מטרות אחרות", "other purposes"]];
  const ofYear = (key: string) => d?.byPurpose?.[key]?.find((p) => p.year === latest?.year) ?? null;
  const out = (origins?.flows ?? []).filter((f) => f.from === iso && f.to !== iso).sort((a, b) => b.count - a.count).slice(0, 3);
  const into = (origins?.flows ?? []).filter((f) => f.to === iso && f.from !== iso).sort((a, b) => b.count - a.count).slice(0, 3);
  const asOrigin = origins?.origins.find((x) => x.iso3 === iso)?.count, asPlace = origins?.destinations.find((x) => x.iso3 === iso)?.count;
  return `<button class="r-backlink" data-iso=""><span class="a-arrow a-arrow--back" aria-hidden="true"></span> ${t("כל המדינות", "All countries")}</button>
    <h3 class="r-cname">${e(name)}</h3><p class="k-note">${e(REGION[g?.region ?? ""] ? t(...REGION[g!.region]!) : g?.region ?? "")}</p>
    <section class="r-block"><span class="k-label">${t("האומדן", "The estimate")}</span>
      ${g?.prevalencePer1000 != null ? `<p class="k-value r-big" dir="ltr">${per(g.prevalencePer1000)}</p><p class="a-plain">${t(`מכל 1,000 תושבים חיים בעבדות מודרנית. בערך ${num(g.estimatedPeople ?? 0)} בני אדם, מתוך ${num(g.population)}.`, `in every 1,000 people live in modern slavery. About ${num(g.estimatedPeople ?? 0)} people, of ${num(g.population)}.`)}</p>`
        : `<p class="a-plain">${t("לאומדן אין מספר למדינה הזו.", "The estimate has no figure for this country.")}</p>`}
      <p class="k-note">${gsiSource ? e(gsiSource.credit) : ""}. ${t(`אומדן לשנת ${gsiSource?.referenceYear ?? ""}.`, `Estimate for ${gsiSource?.referenceYear ?? ""}.`)}</p></section>
    <section class="r-block"><span class="k-label">${t("מי שהרשויות זיהו", "Whom the authorities identified")}</span>
      ${latest?.value != null ? `<p class="k-value r-big" dir="ltr">${num(latest.value)}</p><p class="a-plain">${t(`קורבנות סחר שזוהו ב־${latest.year}.`, `trafficking victims identified in ${latest.year}.`)}</p>`
        : `<p class="a-plain">${t("המדינה לא דיווחה לאו״ם על קורבנות שזוהו, או שהמספר חסוי.", "The country reported no identified victims to the UN, or the number is withheld.")}</p>`}
      ${series.length ? `<div class="r-years r-years--still">${series.map((p) => `<span class="r-year"><i style="height:${p.value ? Math.max(2, Math.round((p.value / top) * 46)) : 0}px"${p.suppressed ? ' class="r-sup"' : ""}></i><span dir="ltr">${p.year}</span><small>${p.suppressed ? t("חסוי", "withheld") : p.value === null ? "–" : num(p.value)}</small></span>`).join("")}</div>` : ""}
      ${latest ? `<p class="a-plain r-purp">${purposes.map(([k, he, en]) => { const p = ofYear(k); return p?.value != null ? `${t(he, en)}: <b dir="ltr">${num(p.value)}</b>` : ""; }).filter(Boolean).join(" · ")}</p>` : ""}
      ${ratio ? `<p class="a-plain r-ratio">${t(`על כל קורבן שזוהה, בערך ${num(ratio)} לפי האומדן.`, `For every victim identified, about ${num(ratio)} by the estimate.`)}</p><p class="k-note">${t("חישוב שלנו: אומדן לשנת 2021 מול זיהויים בשנה אחרת. אוכלוסיות שונות; זה סדר גודל.", "Our calculation: an estimate for 2021 against identifications in another year. Different populations; an order of magnitude.")}</p>` : ""}
      <p class="k-note">${t("UNODC, דרך מאגר ה־SDG של האו״ם (מדד 16.2.2).", "UNODC, through the UN SDG database (indicator 16.2.2).")}</p></section>
    ${asOrigin || asPlace ? `<section class="r-block"><span class="k-label">${t("מסלולים", "Routes")}</span>
      <p class="a-plain">${asOrigin ? t(`${num(asOrigin)} רשומות של קורבנות שהם אזרחי ${name}.`, `${num(asOrigin)} records of victims who are citizens of ${name}.`) : ""} ${asPlace ? t(`${num(asPlace)} רשומות של קורבנות שהוחזקו ב${name}.`, `${num(asPlace)} records of victims held in ${name}.`) : ""}</p>
      ${out.length ? `<p class="a-plain">${t("נלקחו בעיקר אל: ", "Taken mostly to: ")}${out.map((f) => `<button class="r-inline" data-iso="${f.to}">${e(country(f.to))}</button> (${num(f.count)})`).join(", ")}</p>` : ""}
      ${into.length ? `<p class="a-plain">${t("הגיעו בעיקר מ: ", "Came mostly from: ")}${into.map((f) => `<button class="r-inline" data-iso="${f.from}">${e(country(f.from))}</button> (${num(f.count)})`).join(", ")}</p>` : ""}
      <p class="k-note">${e(origins?.source.name ?? "")}. ${t("רשומות סינתטיות.", "Synthetic records.")}</p></section>` : ""}`;
}

export const archiveBody = () => (state.drawer === "cases" ? casesBody() : state.drawer === "routes" ? routesBody() : countriesBody());
export const archiveDrawer = () => state.drawer;
export const archiveCount = () => cases.length;

/** Wire the archive's controls inside `root`. `redraw` repaints the whole card; typing repaints only the list, so the keyboard stays open. */
export function wireArchive(root: HTMLElement, redraw: () => void) {
  const body = root.querySelector<HTMLElement>("#r-body");
  const refresh = () => { if (body) body.innerHTML = archiveBody(); };
  root.addEventListener("click", (event) => {
    const el = event.target as HTMLElement;
    const drawer = el.closest<HTMLElement>("[data-drawer]");
    if (drawer) { state.drawer = drawer.dataset.drawer as typeof state.drawer; redraw(); return; }
    const set = el.closest<HTMLElement>("[data-set]");
    if (set) { const [k, v = ""] = set.dataset.set!.split(":"); (state as Record<string, unknown>)[k!] = v; state.shown = 30; refresh(); return; }
    if (el.closest("[data-more]")) { state.shown += 30; refresh(); return; }
    if (el.closest("[data-more-countries]")) { state.many += 40; refresh(); return; }
    const iso = el.closest<HTMLElement>("[data-iso]");
    if (iso) { state.iso = iso.dataset.iso ?? ""; refresh(); root.querySelector("#r-body")?.scrollIntoView({ block: "start" }); }
  });
  root.addEventListener("input", (event) => {
    const input = event.target as HTMLInputElement;
    if (input.id !== "r-q" && input.id !== "r-place" && input.id !== "r-cq") return;
    if (input.id === "r-q") state.q = input.value; else if (input.id === "r-cq") state.cq = input.value; else state.place = input.value;
    state.shown = 30;
    const at = input.selectionStart;
    refresh();
    const again = root.querySelector<HTMLInputElement>(`#${input.id}`);
    if (again) { again.focus(); if (at !== null) again.setSelectionRange(at, at); }
  });
}
