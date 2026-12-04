/**
 * The plate of animals: the last piece on the projector. One engraved plate, a dark ground and a
 * light line; the buttons above it change the animal, and each animal shows a different figure
 * with the same idea: when the hand comes near, most get away and some cannot.
 *
 *  - fish: everyone in modern slavery in the world (the `estimated` stage of /api/funnel); the marked ones
 *    are the share of identified victims whose documents were taken (CTDC_2026 in web/src/data/facts.ts)
 *  - birds: 1,000 residents of Israel; the ones that cannot lift off the wire are Israel's rate per 1,000
 *    (web/public/data/gsi2023.json), and a hand at rest on one brings up what the state did (/api/detected, israel.json)
 *  - ants: identified victims; the ones under a load are the share held by debt (CTDC_2026.debtPct)
 * A hand at rest on a marked fish or ant brings up a survivor's own words (/api/survivors, approved and public only).
 * No figure and no quote is written in this file.
 */
import "../styles/fonts.css";
import "./sea.css";
import filmVoices from "virtual:voices";
import { CTDC_2026, CTDC_HARM_2026, ILO_2022 } from "../data/facts";
import { countryName } from "../testimonies/iso";
import { lang, setLang } from "../ui/lang";
import { Cage, type Bar } from "./cage";
import { Children, type Porter } from "./children";
import { Field, type Stalk } from "./field";
import { Sound } from "./sound";
import { SIZES, stamps, type Stamps } from "./fish";
import { Goods, type Crate, type Product } from "./goods";
import { Money } from "./money";
import { Routes, type Flow as Route } from "./routes";
import { School, type Fish, type Presence } from "./school";
import { Stadium } from "./stadium";
import { Strings } from "./strings";
import { Flow, Water, paper } from "./water";

type Kind = "fish" | "birds" | "ants" | "money" | "routes" | "children" | "goods" | "cage" | "field";
/** the page is all Hebrew or all English: every text is written in both, and only one is shown */
const t = (he: string, en: string) => (lang === "en" ? en : he);
const LOOK: Record<Kind, { ground: string; ink: string; mark: string; he: string; en: string }> = {
  fish: { ground: "#0D1B2A", ink: "#E7E2D4", mark: "#62D6C0", he: "העולם", en: "The world" },
  birds: { ground: "#1E1528", ink: "#EFE8DC", mark: "#FF8A1F", he: "ישראל", en: "Israel" },
  ants: { ground: "#1B1610", ink: "#EADFC6", mark: "#EBCB4B", he: "חוב", en: "Debt" },
  money: { ground: "#0F1711", ink: "#E3E8D8", mark: "#A9E06B", he: "כסף", en: "Money" },
  routes: { ground: "#111922", ink: "#E2E6EC", mark: "#8FC1FF", he: "מסלולים", en: "Routes" },
  children: { ground: "#21141B", ink: "#F0E4E2", mark: "#FF9DB5", he: "ילדים", en: "Children" },
  goods: { ground: "#191512", ink: "#EDE3D2", mark: "#FF7A00", he: "סחורות", en: "Goods" },
  cage: { ground: "#16161C", ink: "#E6E4EA", mark: "#C9A6FF", he: "שליטה", en: "Control" },
  field: { ground: "#121A14", ink: "#E4E9DC", mark: "#F2D25C", he: "מדינות", en: "Countries" },
};
const num = (n: number) => n.toLocaleString("en-US");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

interface Stage { id: string; value: number; year: number; source?: { name: string }; breakdown?: { forcedLabour?: number }; related?: { forcedLabourProfitUsdPerYear?: number; source?: { name: string } } }
interface Origins { source: { name: string }; years: [number, number]; withBoth: number; abroad: number; home: number; origins: { iso3: string; count: number }[]; destinations: { iso3: string; count: number }[]; flows: Route[] }
interface Imports { source: { credit: string }; totalUsd: number; products: Product[] }
interface Survivor { id: string; name: string; trafficking_type?: string | null; quote_en?: string; quote_he?: string | null; quote_he_note?: string | null; source_publisher?: string; source_date?: string | null; origin_country?: string | null; held_in?: string | null }
interface Article { url: string; title: string; seenAt: string; sourceCountry?: string; relevance: "title" | "body-only" }
interface Gsi { source: { credit: string; referenceYear: number }; countries: { iso3: string; country: string; population: number | null; prevalencePer1000: number | null; estimatedPeople: number | null }[] }
interface Detected { countries: { iso3: string; latest: { year: number; value: number | null } | null }[]; sources?: { name: string }[] }
declare const __STATIC_DATA__: boolean;
/** On the public site there is no data server: the same routes are read from the snapshot taken when the site was built. */
const SNAPSHOT: Record<string, string> = { "/api/funnel": "funnel", "/api/survivors": "survivors", "/api/detected": "detected", "/api/detected?country=ISR": "detected-isr", "/api/news?hours=24": "news", "/api/origins": "origins" };
const get = async <T>(url: string): Promise<T | null> => { try { const r = await fetch(__STATIC_DATA__ && SNAPSHOT[url] ? `${import.meta.env.BASE_URL}data/${SNAPSHOT[url]}.json` : url, { cache: "no-store" }); return r.ok ? ((await r.json()) as T) : null; } catch { return null; } };

/** the size of school a projector laptop draws smoothly; each fish then stands for a round number of people */
const MOST_FISH = 1400, THOUSAND = 1000;
function perFish(people: number, most: number): number { for (let mag = 1; ; mag *= 10) for (const m of [1, 2, 2.5, 4, 5]) if (people / (m * mag) <= most) return m * mag; }

const est0 = (f: { stages: Stage[] } | null) => f?.stages.find((x) => x.id === "estimated") ?? null;

/** Opens the piece inside `host` (which it fills). Returns a function that closes it. */
export async function openSea(host: HTMLElement): Promise<() => void> {
  const params = new URLSearchParams(location.search), debug = params.has("debug"), base = import.meta.env.BASE_URL;
  host.classList.add("sea"); host.dataset.lang = lang;
  host.innerHTML = `<canvas data-layer="paper"></canvas><canvas data-layer="water"></canvas><canvas data-layer="fish"></canvas>
    <div class="sea__tabs" data-tabs>${(Object.keys(LOOK) as Kind[]).map((k) => `<button data-kind="${k}">${t(LOOK[k].he, LOOK[k].en)}</button>`).join("")}<button class="sea__lang" data-lang="${lang === "en" ? "he" : "en"}">${lang === "en" ? "עברית" : "English"}</button></div>
    <p class="sea__hint" data-hint data-off></p><button class="sea__mute" data-mute></button><div class="sea__notes" data-notes></div><div class="sea__card" data-card hidden></div><div class="sea__say" data-say></div><div class="sea__live" data-live></div>`;
  const [paperC, waterC, fishC] = [...host.querySelectorAll("canvas")] as [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  const el = (name: string) => host.querySelector<HTMLElement>(`[data-${name}]`)!;

  // ---- data
  const [funnel, rest, gsi, detected, israel, sizes, ilFound, origins, imports] = await Promise.all([get<{ stages: Stage[] }>("/api/funnel"), get<{ survivors: Survivor[] }>("/api/survivors"), get<Gsi>(`${base}data/gsi2023.json`), get<Detected>("/api/detected"), get<Record<string, { text?: string; source: string }>>(`${base}data/israel.json`),
    get<{ teddy_stadium?: { name_he: string; name_en: string; seats: number; source: string; checked: string } }>(`${base}data/scale.json`),
    get<{ records: { series: string; year: number; value: number | null; sex: string; age: string }[] }>("/api/detected?country=ISR"), get<Origins>("/api/origins"), get<Imports>(`${base}data/gsi-imports.json`)]);
  const profit = est0(funnel)?.related?.forcedLabourProfitUsdPerYear ?? 0, profitSrc = est0(funnel)?.related?.source?.name ?? "", perSecond = profit / (365.25 * 24 * 3600), COIN = 100;
  const usd = (n: number) => (n >= 1e9 ? t(`${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} מיליארד $`, `$${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} billion`) : n >= 1e6 ? t(`${Math.round(n / 1e6)} מיליון $`, `$${Math.round(n / 1e6)} million`) : `$${num(Math.round(n))}`);
  /** the ways people are held, with their counts: every one out of the records where a means of control was recorded */
  const MEANS = ([["abuse", "התעללות נפשית, פיזית או מינית", "abuse: psychological, physical or sexual"], ["deniedNeeds", "מניעת אוכל, שינה או טיפול", "denied food, sleep or care"], ["threats", "איומים", "threats"], ["debt", "חוב", "debt"], ["hours", "שעות עבודה בלי סוף", "endless working hours"], ["documents", "לקיחת מסמכים", "documents taken"], ["drugs", "סמים ואלכוהול", "drugs and alcohol"]] as const)
    .map(([key, he, en]) => ({ name: t(he, en), count: CTDC_HARM_2026[key], share: CTDC_HARM_2026[key] / CTDC_2026.meansRecorded }));
  /** the products of the at-risk list, in the page's language */
  const GOODS: Record<string, string> = { electronics: "אלקטרוניקה", garments: "בגדים", "palm oil": "שמן דקלים", "solar panels": "לוחות סולאריים", textiles: "טקסטיל", timber: "עץ", fish: "דגים", gold: "זהב", cattle: "בקר", sugarcane: "קני סוכר", coffee: "קפה", cocoa: "קקאו", rice: "אורז", coal: "פחם" };
  const good = (p: Product) => (lang === "he" ? GOODS[p.product] ?? p.product : p.product);
  const land = (c: { country: string; iso3: string | null }) => (c.iso3 ? countryName(c.iso3, lang, c.country) : c.country);
  const est = funnel?.stages.find((s) => s.id === "estimated") ?? null;
  const share = CTDC_2026.documentsTaken / CTDC_2026.meansRecorded;
  const each = est ? perFish(est.value, Number(params.get("fish")) || MOST_FISH) : 0, count = est ? Math.round(est.value / each) : 0, heavy = Math.round(count * share);
  const il = gsi?.countries.find((c) => c.iso3 === "ISR"), ilRate = il?.prevalencePer1000 ?? null, teddy = sizes?.teddy_stadium ?? null;
  const inSlavery = ilRate && il?.population ? Math.round((ilRate * il.population) / 1000) : 0, standing = teddy ? Math.max(0, inSlavery - teddy.seats) : 0;
  const found = detected?.countries.find((c) => c.iso3 === "ISR")?.latest, court = israel?.labor_trafficking_prosecutions, noCourt = Boolean(court?.text && /^No labor trafficking prosecution initiated in four consecutive years/.test(court.text));
  // Who the people found were, as far as the source says: by what they were trafficked for and by sex. The groups are used only if
  // they add up to the total exactly; otherwise every one of the found carries the same card.
  const part = (series: string, sex: string) => (found ? ilFound?.records.find((r) => r.series === series && r.year === found.year && r.sex === sex && r.age === "ALLAGE")?.value ?? null : null);
  const kinds = [
    { n: part("VC_HTF_DETVFL", "FEMALE"), who: ["נשים", "women"], one: ["אישה", "A woman"], what: ["סחר לעבודת כפייה", "trafficked for forced labour"], labour: true },
    { n: part("VC_HTF_DETVFL", "MALE"), who: ["גברים", "men"], one: ["גבר", "A man"], what: ["סחר לעבודת כפייה", "trafficked for forced labour"], labour: true },
    { n: part("VC_HTF_DETVSX", "FEMALE"), who: ["נשים", "women"], one: ["אישה", "A woman"], what: ["סחר לניצול מיני", "trafficked for sexual exploitation"], labour: false },
    { n: part("VC_HTF_DETVSX", "MALE"), who: ["גברים", "men"], one: ["גבר", "A man"], what: ["סחר לניצול מיני", "trafficked for sexual exploitation"], labour: false },
  ].filter((k): k is typeof k & { n: number } => Boolean(k.n));
  const told = found?.value && kinds.reduce((a, k) => a + k.n, 0) === found.value ? kinds : [];
  const debt = CTDC_2026.debtPct / 100, HUNDRED = 100, tied = Math.round(HUNDRED * debt);
  // In the Hebrew version only the testimonies that already have an approved Hebrew sentence are shown: none is translated here.
  const order = filmVoices.map((v) => v.id), people = (rest?.survivors ?? []).filter((s) => s.trafficking_type !== "slavery" && (lang === "en" ? s.quote_en : s.quote_he)).sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
  const source = (s: Survivor) => [s.source_publisher, s.source_date].filter(Boolean).join(", ");
  const workers = people.filter((s) => s.trafficking_type === "labor");
  console.info("[animals] which data drives what");
  console.table({
    "fish: how many": { value: count, from: `/api/funnel → stages[id=estimated].value (${est ? num(est.value) : "unavailable"}) ÷ ${num(each)} people per fish` },
    "fish: the marked ones": { value: heavy, from: `facts.ts → CTDC_2026.documentsTaken (${num(CTDC_2026.documentsTaken)}) ÷ meansRecorded (${num(CTDC_2026.meansRecorded)})` },
    "Israel: the stadium": { value: inSlavery, from: `gsi2023.json → Israel prevalencePer1000 (${ilRate ?? "unavailable"}) × population (${il?.population ?? "unavailable"}) ÷ 1000; scale.json → teddy_stadium.seats (${teddy?.seats ?? "unavailable"}); the rest stand` },
    "Israel: the ones found": { value: found?.value ?? "none", from: "/api/detected → Israel latest; israel.json → labor_trafficking_prosecutions.text" },
    "Israel: who each one found is": { value: told.map((k) => `${k.n} ${k.who[1]}, ${k.what[1]}`).join(" + ") || "not told apart", from: "/api/detected?country=ISR → records for the latest year: VC_HTF_DETVFL and VC_HTF_DETVSX by sex, all ages" },
    "debt: the ones on strings": { value: tied, from: `facts.ts → CTDC_2026.debtPct (${CTDC_2026.debtPct}%) of ${HUNDRED} figures` },
    "words on a coloured figure": { value: `${people.length} / ${workers.length}`, from: "/api/survivors (approved, public); ants use only trafficking_type = labor" },
  });
  /** the sentence under the plate, for each animal: what one creature is, and what the marked ones are */
  /** one figure with the few words it needs: the number large, a short label under it */
  const stat = (n: string, label: string, on = false) => `<div class="sea__stat${on ? " sea__stat--on" : ""}"><b>${n}</b><span>${label}</span></div>`;
  const outOf = (n: number, of: number) => t(`${n} מכל ${num(of)}`, `${n} in ${num(of)}`);
  /** under the plate, for each view: its figures as a row of numbers, one line on what the mouse does, and the sources in small */
  const SAY: Record<Kind, { stats: string; how: string; src: string } | null> = {
    fish: est ? { stats: stat(num(est.value), t("בעבדות מודרנית בעולם", "in modern slavery worldwide")) + stat(outOf(Math.round(share * 100), 100), t("בלי מסמכים. לא יכולים לברוח", "had their documents taken. They cannot get away"), true) + stat(`≈ ${num(each)}`, t("בני אדם בכל דמות", "people in each figure")),
      how: t("הזיזו את העכבר בקהל. שימו אותו על דמות צבועה.", "Move the mouse through the crowd. Put it on a coloured figure."),
      src: t(`${est.source?.name ?? ""}, אומדן לשנת ${est.year}. מסמכים: ${CTDC_2026.source}, ${num(CTDC_2026.documentsTaken)} מתוך ${num(CTDC_2026.meansRecorded)} רשומות של קורבנות שזוהו, מצוירים כאן על האומדן.`,
        `${est.source?.name ?? ""}, estimate for ${est.year}. Documents: ${CTDC_2026.source}, ${num(CTDC_2026.documentsTaken)} of ${num(CTDC_2026.meansRecorded)} records of identified victims, drawn here on the estimate.`) } : null,
    birds: inSlavery && teddy && gsi ? { stats: stat(num(inSlavery), t(`בעבדות מודרנית בישראל: ${teddy.name_he}, מלא`, `in modern slavery in Israel: ${teddy.name_en}, full`)) + (found?.value ? stat(num(found.value), t(`זוהו כקורבנות סחר ב־${found.year}`, `identified as trafficking victims in ${found.year}`), true) : "") + (noCourt ? stat("0", t("כתבי אישום על סחר לעבודת כפייה", "indictments for forced-labour trafficking")) : ""),
      how: t("הם בחושך. העכבר הוא פנס.", "They are in the dark. The mouse is a lamp."),
      src: t(`חישוב: שיעור של ${ilRate!.toFixed(1)} לכל 1,000 (GSI 2023) כפול אוכלוסייה של ${num(il!.population!)}, אומדן לשנת ${gsi.source.referenceYear} (${gsi.source.credit}). ${num(teddy.seats)} מושבים (${teddy.source}) ועוד ${num(standing)} עומדים. ${found?.value ? `נמצאו: ${detected?.sources?.[0]?.name ?? "UN SDG 16.2.2"}. ` : ""}${noCourt ? `כתבי אישום: ${court!.source}, ארבע שנים ברצף.` : ""}`,
        `Computed: GSI 2023 rate ${ilRate!.toFixed(1)} per 1,000 × population ${num(il!.population!)}, estimate for ${gsi.source.referenceYear} (${gsi.source.credit}). ${num(teddy.seats)} seats (${teddy.source}) + ${num(standing)} standing. ${found?.value ? `Found: ${detected?.sources?.[0]?.name ?? "UN SDG 16.2.2"}. ` : ""}${noCourt ? `Indictments: ${court!.source}, four years in a row.` : ""}`) } : null,
    ants: { stats: stat(num(HUNDRED), t("קורבנות סחר שזוהו", "identified victims of trafficking")) + stat(String(tied), t("קשורים בחוב", "held by debt"), true),
      how: t("הזיזו אותם עם העכבר. מי שקשור נמשך חזרה.", "Move them with the mouse. Whoever is tied is pulled back."),
      src: t(`${CTDC_2026.source}, ${CTDC_2026.years}: מתוך ${num(CTDC_2026.meansRecorded)} הרשומות שבהן נרשם אמצעי השליטה.`, `${CTDC_2026.source}, ${CTDC_2026.years}: out of the ${num(CTDC_2026.meansRecorded)} records where the means of control was recorded.`) },
    money: profit ? { stats: "", how: t("המטבעות נופלים בקצב האמיתי. אפשר להפיל את הערימות עם העכבר. זה לא עוצר.", "The coins fall at the real rate. The mouse can knock the stacks down. It does not stop."),
      src: t(`${profitSrc}. רווחים לא חוקיים מעבודת כפייה בשנה, מחולקים במספר השניות בשנה. כל מטבע: $${num(COIN)}.`, `${profitSrc}. Illegal profits from forced labour in a year, divided by the seconds in a year. Each coin: $${num(COIN)}.`) } : null,
    routes: origins ? { stats: "", how: t("מימין: מאיפה באו. משמאל: איפה נוצלו. כל דמות: 100 בני אדם. שימו את העכבר על מדינה.", "Left: where they came from. Right: where they were exploited. Each figure: 100 people. Put the mouse on a country."),
      src: t(`${origins.source.name}, ${origins.years[0]}–${origins.years[1]}. ${num(origins.withBoth)} רשומות של קורבנות שזוהו שבהן ידועות גם האזרחות וגם מדינת הניצול; מוצגות 18 המדינות הגדולות בכל צד. הרשומות סינתטיות: הסטטיסטיקה נשמרת, אף שורה אינה אדם אמיתי.`, `${origins.source.name}, ${origins.years[0]}–${origins.years[1]}. ${num(origins.withBoth)} records of identified victims with both citizenship and country of exploitation; the 18 largest countries on each side are shown. The records are synthetic: the statistics hold, no row is a real person.`) } : null,
    children: { stats: "", how: t("כולם סוחבים אותו שק. שימו את העכבר על מישהו בשורה.", "They all carry the same sack. Put the mouse on someone in the line."),
      src: t(`${ILO_2022.source}: כמעט אחד מכל ${ILO_2022.childrenInForcedLabourOneIn} בעבודת כפייה הוא ילד (${num(ILO_2022.childrenInForcedLabour)}). נקרא מהמקור ב־${ILO_2022.checked}. השק והגבהים בציור הם המחשה, לא נתון.`, `${ILO_2022.source}: almost one in ${ILO_2022.childrenInForcedLabourOneIn} of those in forced labour is a child (${num(ILO_2022.childrenInForcedLabour)}). Read from the source on ${ILO_2022.checked}. The sack and the heights in the drawing are an illustration, not data.`) },
    cage: { stats: "", how: t(`כל סורג הוא דרך אחת שבה מחזיקים בני אדם. עוביו: על כמה מתוך ${num(CTDC_2026.meansRecorded)} קורבנות שזוהו. דחפו אותו עם העכבר.`, `Each bar is one way people are held. Its thickness: on how many of ${num(CTDC_2026.meansRecorded)} identified victims. Push it with the mouse.`),
      src: t(`${CTDC_2026.source}, ${CTDC_2026.years}: מתוך ${num(CTDC_2026.meansRecorded)} רשומות של קורבנות שזוהו שבהן נרשם אמצעי שליטה אחד לפחות. אדם אחד יכול להופיע בכמה סורגים.`, `${CTDC_2026.source}, ${CTDC_2026.years}: out of the ${num(CTDC_2026.meansRecorded)} records of identified victims with at least one means of control recorded. One person can be behind several bars.`) },
    field: gsi ? { stats: "", how: t("כל גבעול הוא מדינה. ככל שהוא גבוה יותר, יותר מכל 1,000 תושבים חיים בעבדות מודרנית. העבירו את העכבר בשדה.", "Each stalk is a country. The taller it is, the more of every 1,000 residents live in modern slavery. Run the mouse through the field."),
      src: t(`${gsi.source.credit}. אומדנים לשנת ${gsi.source.referenceYear}, ל־${gsi.countries.filter((c) => c.prevalencePer1000 !== null).length} מדינות. הגובה לפי שורש השיעור, כדי שאפשר יהיה להבחין גם בנמוכים.`, `${gsi.source.credit}. Estimates for ${gsi.source.referenceYear}, for ${gsi.countries.filter((c) => c.prevalencePer1000 !== null).length} countries. Height follows the square root of the rate, so the low ones can still be told apart.`) } : null,
    goods: imports ? { stats: "", how: t("דברים שיש בכל בית. הגודל של כל אחד: כמה משלמות עליו הכלכלות הגדולות בשנה. שימו את העכבר על אחד מהם.", "Things found in every home. The size of each: what the largest economies pay for it in a year. Put the mouse on one."),
      src: t(`${imports.source.credit}. מוצרים בסיכון לעבודת כפייה שמיובאים ל־19 ממדינות ה־G20: לכל מדינה רשומים רק חמשת הגדולים, ולכן הסכומים הם רף תחתון. זה שווי של סחורות, לא מספר של בני אדם.`, `${imports.source.credit}. Products at risk of forced labour imported by 19 of the G20 countries: only each country's five largest are listed, so the sums are lower bounds. This is the value of goods, not a number of people.`) } : null,
  };

  // ---- the plate
  let kind: Kind = (Object.keys(LOOK) as Kind[]).includes(params.get("animal") as Kind) ? (params.get("animal") as Kind) : "fish";
  let W = 0, H = 0, scale = 1, plate = { x: 0, y: 0, w: 0, h: 0 };
  let flow: Flow, water: Water, school: School | null = null, stadium: Stadium | null = null, strings: Strings | null = null, money: Money | null = null, routes: Routes | null = null, kids: Children | null = null, goods: Goods | null = null, cage: Cage | null = null, field: Field | null = null;
  let hotBar: Bar | null = null, hotStalk: Stalk | null = null, hotKid: Porter | null = null, lastX = 0, flood = 0;
  const sound = new Sound();
  let openedAt = performance.now(), hotCrate: Crate | null = null;
  let sheets: Stamps[] = [], marked: Stamps[] = [];
  let lost = 0, boilAt = -1, shown = "", heldFish: Fish | null = null;
  /** the numbers, written on the drawing: each note stands at a place on the plate and points at the thing it counts */
  let notes: { el: HTMLElement; at: () => { x: number; y: number } | null; live?: () => string }[] = [];
  const fctx = fishC.getContext("2d")!, wctx = waterC.getContext("2d")!;
  function say() {
    const s = SAY[kind];
    el("say").innerHTML = (s ? `<p class="sea__how">${esc(s.how)}</p><p class="sea__src">${esc(s.src)}</p>` : `<p class="sea__src">${t("אי אפשר היה לקרוא את הנתונים של הלוח הזה, ולכן לא מצויר דבר", "the figures for this plate could not be read, so nothing is drawn")}</p>`);
    for (const b of el("tabs").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
  }
  function build() {
    const look = LOOK[kind];
    for (const [k, v] of [["--ground", look.ground], ["--ink", look.ink], ["--mark", look.mark]] as const) host.style.setProperty(k, v);
    W = host.clientWidth; H = host.clientHeight;
    scale = Number(params.get("scale")) || Math.min(2, devicePixelRatio || 1);
    const mx = Math.max(40, Math.round(W * 0.04)), top = Math.max(70, Math.round(H * 0.095)), bottom = Math.max(96, Math.round(H * 0.115));
    plate = { x: mx, y: top, w: W - mx * 2, h: H - top - bottom };
    paperC.width = W * scale; paperC.height = H * scale; paperC.style.cssText = `left:0;top:0;width:${W}px;height:${H}px`;
    const pctx = paperC.getContext("2d")!; el("hint").textContent = t("הזיזו את העכבר לאט", "move slowly"); pctx.setTransform(scale, 0, 0, scale, 0, 0); paper(pctx, W, H, plate, look.ink, look.ground);
    for (const c of [waterC, fishC]) { c.width = plate.w * scale; c.height = plate.h * scale; c.style.cssText = `left:${plate.x}px;top:${plate.y}px;width:${plate.w}px;height:${plate.h}px`; }
    flow = new Flow(plate.w, plate.h); flow.update(0);
    school = null; stadium = null; strings = null; money = null; routes = null; kids = null; goods = null; cage = null; field = null; hotBar = null; hotStalk = null; flood = 0; heldFish = null; hotCrate = null; shown = ""; openedAt = performance.now(); el("card").hidden = true; boilAt = -1;
    if (kind === "fish") {
      water = new Water(flow, Math.round((plate.w * plate.h) / 560));
      sheets = SIZES.map((s) => stamps(s, look.ink, scale)); marked = SIZES.map((s) => stamps(s, look.mark, scale));
      school = count ? new School(plate.w, plate.h, count, heavy, flow) : null;
      for (let i = 0; i < lost; i++) school?.loseOne();
    } else if (kind === "birds") {
      stadium = inSlavery && teddy ? new Stadium(plate.w, plate.h, teddy.seats, standing, told.length ? told.map((k) => k.n) : [found?.value ?? 0], look.ink, look.mark, scale) : null;
    } else if (kind === "ants") strings = new Strings(plate.w, plate.h, HUNDRED, tied);
    else if (kind === "money") money = profit ? new Money(plate.w, plate.h, perSecond / COIN) : null;
    else if (kind === "routes") routes = origins ? new Routes(plate.w, plate.h, origins.flows, origins.origins, origins.destinations, (iso) => countryName(iso, lang, iso), 100, lang === "he") : null;
    if (kind === "routes") { sheets = [stamps(30, look.ink, scale)]; marked = [stamps(30, look.mark, scale)]; }
    else if (kind === "children") kids = new Children(plate.w, plate.h, 2 * ILO_2022.childrenInForcedLabourOneIn, ILO_2022.childrenInForcedLabourOneIn, lang === "he" ? -1 : 1);
    else if (kind === "goods") goods = imports ? new Goods(plate.w, plate.h, imports.products) : null;
    else if (kind === "cage") cage = new Cage(plate.w, plate.h, MEANS);
    else if (kind === "field") field = gsi ? new Field(plate.w, plate.h, gsi.countries.filter((c) => c.prevalencePer1000 !== null && c.estimatedPeople !== null).map((c) => ({ iso3: c.iso3, name: countryName(c.iso3, lang, c.country), rate: c.prevalencePer1000!, people: c.estimatedPeople! }))) : null;
    // ---- the notes: where each stands (as shares of the plate) and what it points at
    const box = el("notes"); box.style.cssText = `left:${plate.x}px;top:${plate.y}px;width:${plate.w}px;height:${plate.h}px`; box.innerHTML = ""; notes = [];
    const note = (x: number, y: number, html: string, at: () => { x: number; y: number } | null, live?: () => string) => { const d = document.createElement("div"); d.className = "sea__note"; d.innerHTML = html; d.style.left = `${x * 100}%`; d.style.top = `${y * 100}%`; box.append(d); notes.push({ el: d, at, live }); };
    if (school && est) {
      const sc = school, pick = (heavy: boolean, x: number, y: number) => sc.fish.filter((f) => f.heavy === heavy).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null;
      const one = pick(true, plate.w * 0.2, plate.h * 0.8), plain = pick(false, plate.w * 0.85, plate.h * 0.2);
      note(0.02, 0.05, stat(num(est.value), t("בעבדות מודרנית בעולם", "in modern slavery worldwide")), () => { let x = 0, y = 0, n = 0; for (const f of sc.fish) if (f.state !== "gone") { x += f.x; y += f.y; n++; } return n ? { x: x / n, y: y / n } : null; });
      note(0.02, 0.8, stat(outOf(Math.round(share * 100), 100), t("בלי מסמכים. לא יכולים לברוח", "had their documents taken. They cannot get away"), true), () => (one && one.state !== "gone" ? { x: one.x, y: one.y - 14 } : null));
      note(0.8, 0.05, stat(`≈ ${num(each)}`, t("בני אדם בדמות אחת", "people in one figure")), () => (plain && plain.state !== "gone" ? { x: plain.x, y: plain.y - 14 } : null));
    } else if (stadium) {
      const st = stadium, pit = st.pitch(), spot = { x: plate.w * 0.86, y: plate.h * 0.3 }, dot = [...st.chosen].sort((a, b) => Math.hypot(a.x - spot.x, a.y - spot.y) - Math.hypot(b.x - spot.x, b.y - spot.y))[0] ?? null;
      note(0.02, 0.36, stat(num(inSlavery), t(`חיים בעבדות מודרנית בישראל: ${teddy!.name_he} מלא`, `live in modern slavery in Israel: a full ${teddy!.name_en}`)), () => st.stands(-1));
      if (found?.value) note(0.83, 0.2, stat(num(found.value), t(`זוהו כקורבנות סחר ב־${found.year}`, `identified as trafficking victims in ${found.year}`), true), () => dot);
      if (noCourt) note((pit.x + pit.w / 2) / plate.w - 0.07, (pit.y + pit.h / 2) / plate.h - 0.11, stat("0", t("כתבי אישום על סחר לעבודת כפייה", "indictments for forced-labour trafficking")), () => null); // the empty pitch holds the zero
    } else if (strings) {
      const sg = strings, tiedOne = sg.souls.filter((q) => q.tied).sort((a, b) => a.hx - b.hx)[1] ?? null, freeOne = sg.souls.filter((q) => !q.tied && q.y > plate.h * 0.8).sort((a, b) => a.hx - b.hx)[2] ?? sg.souls[0] ?? null;
      note(0.02, 0.08, stat(String(tied), t("קשורים בחוב", "held by debt"), true), () => (tiedOne ? { x: (tiedOne.hx + tiedOne.x) / 2, y: (tiedOne.y - tiedOne.h * 0.8) * 0.42 } : null));
      note(0.02, 0.68, stat(num(HUNDRED), t("קורבנות סחר שזוהו", "identified victims of trafficking")), () => (freeOne ? { x: freeOne.x, y: freeOne.y - freeOne.h - 4 } : null));
    } else if (money) {
      const mo = money;
      note(0.02, 0.05, stat(usd(profit), t("רווחים מעבודת כפייה, בשנה", "profit from forced labour, a year")), () => mo.peak());
      note(0.02, 0.3, stat(`$${num(Math.round(perSecond))}`, t("בכל שנייה", "every second"), true), () => null);
      note(0.72, 0.05, stat("$0", t("מאז שפתחתם את המסך הזה", "since you opened this screen")), () => null, () => `$${num(Math.round(((performance.now() - openedAt) / 1000) * perSecond))}`);
    } else if (routes && origins) {
      note(0.4, 0.03, stat(num(origins.abroad), t("נוצלו במדינה אחרת", "exploited in another country"), true), () => null);
      note(0.4, 0.82, stat(num(origins.home), t("נוצלו בארצם", "exploited in their own country")), () => null);
    } else if (kids) {
      const kd = kids;
      note(0.02, 0.05, stat(num(ILO_2022.childrenInForcedLabour), t("ילדים בעבודת כפייה בעולם", "children in forced labour worldwide"), true), () => { const c = kd.aChild(); return c ? kd.top(c) : null; });
      note(0.72, 0.05, stat(outOf(1, ILO_2022.childrenInForcedLabourOneIn), t("מי שבעבודת כפייה הוא ילד", "of those in forced labour is a child")), () => null);
    } else if (cage) {
    } else if (field) {
      const fl = field, tallest = fl.stalks.at(-1) ?? null, home = fl.stalks.find((q) => q.c.iso3 === "ISR") ?? null;
      if (tallest) note(0.6, 0.04, stat(tallest.c.rate.toFixed(1), t(`מכל 1,000 ב${tallest.c.name}: הגבוה ביותר`, `of every 1,000 in ${tallest.c.name}: the highest`), true), () => fl.top(tallest));
      if (home) note(0.02, 0.3, stat(home.c.rate.toFixed(1), t(`מכל 1,000 ב${home.c.name}`, `of every 1,000 in ${home.c.name}`), true), () => fl.top(home));
    } else if (goods && imports) {
      const gd = goods;
      note(0.02, 0.05, stat(usd(imports.totalUsd), t("מוצרים בסיכון לעבודת כפייה, שהכלכלות הגדולות קונות בשנה", "goods at risk of forced labour, bought by the largest economies in a year")), () => (gd.crates[0] ? { x: gd.crates[0].x + gd.crates[0].s * 0.3, y: gd.crates[0].y - gd.crates[0].s * 0.9 } : null));
    }
    const [near, far] = lang === "en" ? ["left", "right"] : ["right", "left"]; // English reads from the left, so the page is mirrored
    el("tabs").style.cssText = `${near}:${mx}px;bottom:${H - plate.y + 14}px`;
    el("hint").style.cssText = `${far}:${mx}px;bottom:${H - plate.y + 16}px`;
    el("say").style.cssText = `${near}:${mx}px;top:${plate.y + plate.h + 16}px`;
    el("live").style.cssText = `${far}:${mx}px;top:${plate.y + plate.h + 18}px`;
    el("mute").style.cssText = `${far}:${mx}px;bottom:${H - plate.y + 14}px`;
    say();
  }
  /** the back of the plate, redrawn a few times a second: the currents the crowd moves in. The other two views have no back. */
  function back(time: number) {
    wctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (kind !== "fish") { wctx.clearRect(0, 0, plate.w, plate.h); return; }
    flow.update(time * 0.03); water.draw(wctx, LOOK[kind].ink);
  }

  // ---- the presence
  const hand: Presence = { x: 0, y: 0, on: false };
  let movedAt = performance.now(), restAt = performance.now(), restX = 0, restY = 0;
  const onMove = (event: PointerEvent) => {
    const box = fishC.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, now = performance.now();
    hand.on = x >= 0 && y >= 0 && x <= box.width && y <= box.height; hand.x = x; hand.y = y; movedAt = now;
    if (Math.hypot(x - restX, y - restY) > 5) { restX = x; restY = y; restAt = now; }
  };
  const onLeave = () => { hand.on = false; };
  const onTab = (event: MouseEvent) => { const l = (event.target as HTMLElement).closest<HTMLElement>("button[data-lang]"); if (l) { setLang(l.dataset.lang === "en" ? "en" : "he"); return; }
    const b = (event.target as HTMLElement).closest<HTMLElement>("[data-kind]"); if (b && b.dataset.kind !== kind) { kind = b.dataset.kind as Kind; build(); } };
  /** a click: each view answers it in its own way */
  const onClick = (event: PointerEvent) => {
    sound.wake();
    if ((event.target as HTMLElement).closest("button, a")) return;
    const box = fishC.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    if (x < 0 || y < 0 || x > box.width || y > box.height) return;
    if (school) { school.scare(x, y); sound.hush(0.09, 1.4); } // a fright runs through the crowd
    else if (stadium) { flood = 1; sound.thud(); } // the floodlights come on, and go out again
    else if (strings) { const s = strings.pluck(x, y); if (s) sound.pluck(70 + (1 - s.y / plate.h) * 90 + (s.seed % 7) * 6); } // a string is plucked: it holds
    else if (money) { money.shake(); sound.thud(0.25); } // every stack comes down. The coins keep falling.
    else if (cage) { const b = cage.near(x); if (b) { cage.strike(b, (b.x > x ? 1 : -1) * 9); sound.pluck(150 - b.m.share * 150, 0.16); } } // a bar is struck: it rings and stays
    else if (field) { field.gust = (x < plate.w / 2 ? 1 : -1) * 1.6; sound.hush(0.1, 2); } // a gust through the field
    else if (goods) { const c = goods.at(x, y); if (c) { c.lift = 3.2; sound.thud(0.12); } } // the thing jumps on its shelf
    else if (kids || routes) sound.hush(0.05, 0.8);
  };
  host.addEventListener("pointerdown", onClick);
  const muteLabel = () => { el("mute").textContent = sound.on ? t("צליל: פועל", "sound: on") : t("צליל: כבוי", "sound: off"); };
  el("mute").addEventListener("click", () => { sound.on = !sound.on; if (!sound.on) sound.close(); muteLabel(); }); muteLabel();
  host.addEventListener("pointermove", onMove); host.addEventListener("pointerdown", onMove); host.addEventListener("pointerleave", onLeave); el("tabs").addEventListener("click", onTab);
  host.style.cursor = "none"; el("tabs").style.cursor = "pointer";

  // ---- live: news of trafficking and forced labour. Among the fish a new article is one fish gone. Nothing is ever made up here.
  const seen = new Set<string>(), queue: Article[] = [];
  let first = true, liveNote = "", event = "", eventUntil = 0, closed = false;
  const clock = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const showLive = () => { el("live").innerHTML = `${event}<p>${liveNote}</p>`; };
  async function poll() {
    const news = await get<{ articles: Article[]; stale?: boolean; total: number }>("/api/news?hours=24");
    if (closed) return;
    if (!news) liveNote = t(`העדכון החי נעצר: אי אפשר היה לקרוא את החדשות ב־${clock(new Date())}.`, `Live feed paused: the news could not be read at ${clock(new Date())}.`);
    else {
      for (const a of news.articles) { if (seen.has(a.url)) continue; seen.add(a.url); if (!first && a.relevance === "title") queue.push(a); }
      first = false;
      liveNote = __STATIC_DATA__ ? t(`כתבות על סחר בבני אדם ב־24 השעות שלפני בניית האתר: ${news.total} (GDELT). האתר הציבורי אינו מתעדכן בזמן אמת.`, `News reports on trafficking in the 24 hours before this site was built: ${news.total} (GDELT). The public site does not update live.`)
        : news.stale ? t(`העדכון החי נעצר: GDELT לא ענה לשרת הנתונים. נקרא לאחרונה ב־${clock(new Date())}.`, `Live feed paused: GDELT has not answered the data server. Last read ${clock(new Date())}.`)
        : t(`חי: ${news.total} כתבות על סחר בבני אדם ב־24 השעות האחרונות (GDELT), נקרא ב־${clock(new Date())}. בתצוגת העולם, דמות אחת עוזבת על כל כתבה חדשה.`, `Live: ${news.total} news reports on trafficking in the last 24 hours (GDELT), read ${clock(new Date())}. In the world view, one figure leaves for each new report.`);
    }
    showLive();
  }
  const pollTimer = __STATIC_DATA__ ? 0 : setInterval(() => { void poll(); }, 60_000);
  void poll();

  /** the card beside the mouse: what the creature under it stands for, and for a marked one, a person's words or what the state did */
  function card(html: string, small: boolean) {
    const c = el("card");
    if (html !== shown) { shown = html; c.innerHTML = html; c.hidden = !html; c.classList.toggle("sea__card--small", small); }
    if (!html) return;
    const w = c.offsetWidth, h = c.offsetHeight, x = plate.x + hand.x, y = plate.y + hand.y;
    c.style.left = `${Math.max(8, Math.min(W - w - 8, x + (x > W * 0.55 ? -w - 26 : 26)))}px`; c.style.top = `${Math.max(8, Math.min(H - h - 8, y + (y > H * 0.5 ? -h - 22 : 22)))}px`;
  }
  /** a person's words: the sentence, large, in the page's language, then who said it and where they were held */
  function quoteCard(v: Survivor) {
    const where = (iso: string) => countryName(iso, lang, iso), from = v.origin_country && v.origin_country !== v.held_in ? where(v.origin_country) : null, held = v.held_in ? where(v.held_in) : null;
    return `<p class="sea__quote">${lang === "en" ? `“${esc(v.quote_en!)}”` : `״${esc(v.quote_he!)}״`}</p>
      <p class="sea__who"><b>${esc(v.name)}</b>${from ? t(` · מ${esc(from)}`, ` · from ${esc(from)}`) : ""}${held ? t(` · הוחזק/ה ב${esc(held)}`, ` · held in ${esc(held)}`) : ""}</p>
      <p class="sea__src">${esc([lang === "he" && v.quote_he_note ? v.quote_he_note : "", source(v)].filter(Boolean).join(" · "))}</p>`;
  }

  // ---- the frame
  let prev = performance.now(), raf = 0, slow = 0, work = 0, worst = 0, worstAt = 0;
  const meter = debug ? host.appendChild(Object.assign(document.createElement("div"), { className: "sea__meter" })) : null;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const ms = now - prev, dt = Math.min(2.5, ms / 16.667), time = now / 1000, look = LOOK[kind];
    prev = now;
    const idle = now - movedAt > 20_000;
    if (idle) hand.on = false;
    el("hint").toggleAttribute("data-off", !idle);
    const boil = Math.floor(now / 150);
    if (boil !== boilAt) { boilAt = boil; back(time); }
    if (queue.length && now > eventUntil) {
      const a = queue.shift()!;
      if (school?.loseOne()) lost++;
      event = `<p><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc([a.sourceCountry ? t(`דווח מ־${a.sourceCountry}`, `reported from ${a.sourceCountry}`) : "", a.title, a.seenAt.slice(0, 10)].filter(Boolean).join(", "))}</a></p>`;
      eventUntil = now + 6000; showLive();
    } else if (event && now > eventUntil) { event = ""; showLive(); }
    fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, fishC.width, fishC.height);
    let html = "", small = false;
    if (school) {
      school.calm += ((idle ? 1 : 0) - school.calm) * 0.01 * dt;
      // the mouse on a marked fish holds it where it is and brings up a person's words; the same fish always gives the same person
      const f = hand.on ? (heldFish && Math.hypot(heldFish.x - hand.x, heldFish.y - hand.y) < 60 ? heldFish : school.heavyNear(hand.x, hand.y, 46)) : null;
      if (f !== heldFish) { if (heldFish) heldFish.state = "swim"; heldFish = f; if (f) f.state = "held"; }
      if (f && people.length) html = quoteCard(people[school.fish.indexOf(f) % people.length]!);
      else if (hand.on && est && school.fish.some((q) => q.state === "swim" && Math.hypot(q.x - hand.x, q.y - hand.y) < 22)) { small = true; html = stat(`≈ ${num(each)}`, t("בני אדם בדמות אחת", "people in one figure")); }
      school.step(dt, time, hand);
      school.draw(fctx, scale, sheets, marked, boil);
    } else if (stadium) {
      flood = Math.max(0, flood - dt / 110); stadium.draw(fctx, scale, flood > 0 ? { x: hand.x, y: hand.y, on: true } : hand, Math.max(70, plate.h * 0.13) + Math.sin(Math.min(1, flood) * Math.PI) * plate.w);
      const near = hand.on ? stadium.chosen.find((q) => Math.hypot(q.x - hand.x, q.y - hand.y) < 26) : undefined;
      const kindOf = near ? told[near.group] : undefined;
      if (near && kindOf && found) html = `<p class="sea__who"><b>${t(kindOf.one[0]!, kindOf.one[1]!)}</b> · ${t(`מבין ${num(found.value!)} שזוהו כקורבנות סחר ב־${found.year}`, `one of the ${num(found.value!)} identified as victims in ${found.year}`)}</p>
        <div class="sea__stats">${stat(num(kindOf.n), t(`${kindOf.who[0]}: ${kindOf.what[0]}`, `${kindOf.who[1]} ${kindOf.what[1]}`), true)}${kindOf.labour ? (noCourt ? stat("0", t("כתבי אישום, 4 שנים ברצף", "indictments, 4 years in a row")) : "") : stat("?", t("כתבי אישום: אין לנו נתון", "indictments: we have no figure"))}</div>`;
      else if (near && found?.value) html = `<div class="sea__stats">${stat(num(found.value), t(`זוהו כקורבנות סחר ב־${found.year}`, `identified as trafficking victims in ${found.year}`), true)}${noCourt ? stat("0", t("כתבי אישום, 4 שנים ברצף", "indictments, 4 years in a row")) : ""}</div>`;
      else if (hand.on && stadium.inStands(hand.x, hand.y)) { small = true; html = stat("1", t("אדם אחד. לא זוהה", "one person. Not identified")); }
    } else if (strings) {
      strings.step(dt, hand); strings.draw(fctx, scale, look.ink, look.mark, boil);
      const who = hand.on ? strings.near(hand.x, hand.y, 34) : null;
      if (who?.tied && workers.length) html = quoteCard(workers[who.seed % workers.length]!);
      else if (who) { small = true; html = stat(outOf(1, HUNDRED), t("בלי חוט", "no string")); }
    }
    else if (money) { money.step(dt, hand); money.draw(fctx, scale, look.ink, look.mark, boil); }
    else if (routes && origins) {
      routes.step(dt);
      const lit = hand.on ? routes.near(hand.x, hand.y) : null;
      routes.draw(fctx, scale, look.ink, look.mark, lit, `500 ${Math.max(11, Math.round(plate.h * 0.021))}px Atlas, sans-serif`, sheets[0]!, marked[0]!, boil);
      if (lit) { const list = routes.partners(lit.node.iso, lit.origin).slice(0, 3); html = `<p class="sea__who"><b>${esc(lit.node.name)}</b></p><div class="sea__stats">${stat(num(lit.node.count), lit.origin ? t("אנשים שבאו מכאן", "people who came from here") : t("אנשים שנוצלו כאן", "people exploited here"), true)}</div>
        <p class="sea__who">${esc(lit.origin ? t("נוצלו ב:", "exploited in:") : t("באו מ:", "came from:"))} ${list.map((q) => `${esc(countryName(q.iso, lang, q.iso))} ${num(q.count)}`).join(" · ")}</p>`; }
    } else if (kids) {
      hotKid = hand.on ? kids.near(hand.x, hand.y) : null;
      kids.step(dt, hotKid); kids.draw(fctx, scale, look.ink, look.mark, boil, hotKid);
      if (hotKid) html = hotKid.child ? `<div class="sea__stats">${stat(outOf(1, ILO_2022.childrenInForcedLabourOneIn), t("ילד או ילדה. אותו משא.", "a child. The same load."), true)}</div>` : (small = true, stat("1", t("מבוגר או מבוגרת, בעבודת כפייה", "an adult, in forced labour")));
    } else if (goods && imports) {
      hotCrate = hand.on ? goods.at(hand.x, hand.y) : null;
      goods.draw(fctx, scale, look.ink, look.mark, boil, hotCrate, good, (px) => `700 ${Math.round(px)}px Atlas, sans-serif`);
      if (hotCrate) { const c = hotCrate.p; html = `<p class="sea__who"><b>${esc(good(c))}</b></p><div class="sea__stats">${stat(usd(c.valueUsd), t("בשנה", "a year"), true)}</div>
        <p class="sea__who">${esc(t("מגיע מ:", "comes from:"))} ${c.origins.slice(0, 3).map((o) => esc(land(o))).join(" · ")}</p><p class="sea__who">${esc(t("הקונות הגדולות:", "largest buyers:"))} ${c.importers.slice(0, 3).map((o) => esc(land(o))).join(" · ")}</p>`; }
    }
    else if (cage) {
      cage.step(dt, hand, lastX); hotBar = hand.on ? cage.near(hand.x) : null;
      cage.draw(fctx, scale, look.ink, look.mark, boil, hotBar, (px) => `500 ${Math.round(px)}px "Index Mono", monospace`, (m) => `${Math.round(m.share * 100)}%`);
      if (hotBar) html = `<p class="sea__who"><b>${esc(hotBar.m.name)}</b></p><div class="sea__stats">${stat(num(hotBar.m.count), t(`מתוך ${num(CTDC_2026.meansRecorded)} קורבנות שזוהו`, `of ${num(CTDC_2026.meansRecorded)} identified victims`), true)}</div>`;
    } else if (field) {
      field.step(dt, time, hand); hotStalk = hand.on ? field.near(hand.x, hand.y) : null;
      field.draw(fctx, scale, look.ink, look.mark, boil, hotStalk, "ISR");
      if (hotStalk) html = `<p class="sea__who"><b>${esc(hotStalk.c.name)}</b></p><div class="sea__stats">${stat(hotStalk.c.rate.toFixed(1), t("מכל 1,000 תושבים", "of every 1,000 residents"), true)}${stat(num(hotStalk.c.people), t("בני אדם (אומדן)", "people (estimate)"))}</div>`;
    }
    lastX = hand.x;
    for (const n of notes) if (n.live) { const b = n.el.querySelector("b"), v = n.live(); if (b && b.textContent !== v) b.textContent = v; }
    card(html, small);
    // each note's line: from the note to what it counts, with a small ring where it lands. Drawn every frame, because what it counts moves.
    fctx.setTransform(scale, 0, 0, scale, 0, 0); fctx.strokeStyle = look.ink; fctx.lineWidth = 0.9; fctx.lineCap = "round";
    for (const n of notes) {
      const to = n.at(); if (!to) continue;
      const x0 = n.el.offsetLeft, y0 = n.el.offsetTop, w = n.el.offsetWidth, hh = n.el.offsetHeight, sx = Math.max(x0, Math.min(x0 + w, to.x)), sy = Math.max(y0, Math.min(y0 + hh, to.y)), d = Math.hypot(to.x - sx, to.y - sy);
      if (d < 14) continue;
      const ux = (to.x - sx) / d, uy = (to.y - sy) / d, mx2 = (sx + to.x) / 2 - uy * d * 0.08 + Math.sin(boil * 1.3 + x0) * 0.8, my2 = (sy + to.y) / 2 + ux * d * 0.08 + Math.cos(boil * 1.7 + y0) * 0.8;
      fctx.globalAlpha = 0.6; fctx.beginPath(); fctx.moveTo(sx + ux * 6, sy + uy * 6); fctx.quadraticCurveTo(mx2, my2, to.x - ux * 7, to.y - uy * 7); fctx.stroke();
      fctx.globalAlpha = 0.9; fctx.beginPath(); fctx.arc(to.x, to.y, 6, 0, 6.3); fctx.stroke();
    }
    fctx.globalAlpha = 1;
    if (hand.on) { // the presence itself: a small ring, so the room can see where it is
      fctx.setTransform(scale, 0, 0, scale, 0, 0); fctx.strokeStyle = look.ink; fctx.globalAlpha = 0.6; fctx.lineWidth = 0.9;
      fctx.beginPath(); fctx.arc(hand.x + Math.sin(boil * 1.7) * 0.4, hand.y + Math.cos(boil * 2.3) * 0.4, 7, 0, 6.3); fctx.stroke(); fctx.globalAlpha = 1;
    }
    if (meter) { const took = performance.now() - now; slow = slow * 0.95 + ms * 0.05; work = work * 0.95 + took * 0.05; if (took > worst || now - worstAt > 2000) { worst = took; worstAt = now; } meter.textContent = `${kind} · frame ${slow.toFixed(1)} ms · work ${work.toFixed(1)} ms · worst ${worst.toFixed(1)} ms · ×${scale}`; }
  }

  let resizeTimer = 0;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(build, 200); };
  addEventListener("resize", onResize);
  await document.fonts.load('700 30px "Atlas"').catch(() => undefined);
  build();
  raf = requestAnimationFrame(frame);
  if (debug) (window as unknown as Record<string, unknown>).__sea = {
    marked: () => (kind === "fish" ? school?.fish.filter((f) => f.heavy && f.state === "swim").map((f) => ({ x: f.x, y: f.y })) : kind === "birds" ? stadium?.chosen.map((q) => ({ ...q })) : strings?.souls.filter((q) => q.tied).map((q) => ({ x: q.x, y: q.y - q.h * 0.5 })))?.map((p) => ({ ...p, x: p.x + plate.x, y: p.y + plate.y })) ?? [],
    state: () => ({ kind, card: el("card").hidden ? "" : el("card").innerText.replace(/\s+/g, " ").slice(0, 90), moved: strings ? Math.round(strings.souls.reduce((t, q) => t + Math.abs(q.x - q.hx), 0)) : null }),
  };

  return () => {
    closed = true; cancelAnimationFrame(raf); clearInterval(pollTimer); clearTimeout(resizeTimer);
    removeEventListener("resize", onResize);
    host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerdown", onMove); host.removeEventListener("pointerleave", onLeave);
    sound.close(); host.removeEventListener("pointerdown", onClick);
    host.classList.remove("sea"); host.innerHTML = ""; host.removeAttribute("style");
  };
}

// sea.html is this piece on its own page (the projector opens it over the closing cards instead: screening/screen.ts).
// On the public site it carries the small menu to the other parts.
const own = document.getElementById("sea");
if (own) { void openSea(own); if (__STATIC_DATA__) void import("../ui/parts").then((m) => m.mountPartsMenu("animals")); }
