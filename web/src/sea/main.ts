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
import { CTDC_2026 } from "../data/facts";
import { countryName } from "../testimonies/iso";
import { Ants, antStamps, type Ant, type AntStamps } from "./ants";
import { Birds, birdStamps, type BirdStamps } from "./birds";
import { SIZES, drawLines, stamps, type Stamps } from "./fish";
import { School, type Fish, type Presence } from "./school";
import { Flow, Water, paper } from "./water";

type Kind = "fish" | "birds" | "ants";
const LOOK: Record<Kind, { ground: string; ink: string; mark: string; he: string }> = {
  fish: { ground: "#0D1B2A", ink: "#E7E2D4", mark: "#62D6C0", he: "דגים" },
  birds: { ground: "#1E1528", ink: "#EFE8DC", mark: "#FF8A1F", he: "ציפורים" },
  ants: { ground: "#1B1610", ink: "#EADFC6", mark: "#EBCB4B", he: "נמלים" },
};
const num = (n: number) => n.toLocaleString("en-US");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

interface Stage { id: string; value: number; year: number; source?: { name: string } }
interface Survivor { id: string; name: string; trafficking_type?: string | null; quote_en?: string; quote_he?: string | null; quote_he_note?: string | null; source_publisher?: string; source_date?: string | null; origin_country?: string | null; held_in?: string | null }
interface Article { url: string; title: string; seenAt: string; sourceCountry?: string; relevance: "title" | "body-only" }
interface Gsi { source: { credit: string; referenceYear: number }; countries: { iso3: string; population: number | null; prevalencePer1000: number | null }[] }
interface Detected { countries: { iso3: string; latest: { year: number; value: number | null } | null }[]; sources?: { name: string }[] }
declare const __STATIC_DATA__: boolean;
/** On the public site there is no data server: the same routes are read from the snapshot taken when the site was built. */
const SNAPSHOT: Record<string, string> = { "/api/funnel": "funnel", "/api/survivors": "survivors", "/api/detected": "detected", "/api/news?hours=24": "news" };
const get = async <T>(url: string): Promise<T | null> => { try { const r = await fetch(__STATIC_DATA__ && SNAPSHOT[url] ? `${import.meta.env.BASE_URL}data/${SNAPSHOT[url]}.json` : url, { cache: "no-store" }); return r.ok ? ((await r.json()) as T) : null; } catch { return null; } };

/** the size of school a projector laptop draws smoothly; each fish then stands for a round number of people */
const MOST_FISH = 1400, THOUSAND = 1000;
function perFish(people: number, most: number): number { for (let mag = 1; ; mag *= 10) for (const m of [1, 2, 2.5, 4, 5]) if (people / (m * mag) <= most) return m * mag; }

/** Opens the piece inside `host` (which it fills). Returns a function that closes it. */
export async function openSea(host: HTMLElement): Promise<() => void> {
  const params = new URLSearchParams(location.search), debug = params.has("debug"), base = import.meta.env.BASE_URL;
  host.classList.add("sea");
  host.innerHTML = `<canvas data-layer="paper"></canvas><canvas data-layer="water"></canvas><canvas data-layer="fish"></canvas>
    <div class="sea__tabs" data-tabs>${(Object.keys(LOOK) as Kind[]).map((k) => `<button data-kind="${k}">${LOOK[k].he}</button>`).join("")}</div>
    <p class="sea__hint" data-hint data-off>הזיזו את העכבר לאט</p><div class="sea__card" data-card hidden></div><div class="sea__say" data-say></div><div class="sea__live" data-live></div>`;
  const [paperC, waterC, fishC] = [...host.querySelectorAll("canvas")] as [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  const el = (name: string) => host.querySelector<HTMLElement>(`[data-${name}]`)!;

  // ---- data
  const [funnel, rest, gsi, detected, israel] = await Promise.all([get<{ stages: Stage[] }>("/api/funnel"), get<{ survivors: Survivor[] }>("/api/survivors"), get<Gsi>(`${base}data/gsi2023.json`), get<Detected>("/api/detected"), get<Record<string, { text?: string; source: string }>>(`${base}data/israel.json`)]);
  const est = funnel?.stages.find((s) => s.id === "estimated") ?? null;
  const share = CTDC_2026.documentsTaken / CTDC_2026.meansRecorded;
  const each = est ? perFish(est.value, Number(params.get("fish")) || MOST_FISH) : 0, count = est ? Math.round(est.value / each) : 0, heavy = Math.round(count * share);
  const il = gsi?.countries.find((c) => c.iso3 === "ISR"), ilRate = il?.prevalencePer1000 ?? null, cannotFly = ilRate ? Math.round(ilRate) : 0;
  const found = detected?.countries.find((c) => c.iso3 === "ISR")?.latest, court = israel?.labor_trafficking_prosecutions, noCourt = Boolean(court?.text && /^No labor trafficking prosecution initiated in four consecutive years/.test(court.text));
  const debt = CTDC_2026.debtPct / 100, loaded = Math.round(THOUSAND * debt);
  const order = filmVoices.map((v) => v.id), people = (rest?.survivors ?? []).filter((s) => s.trafficking_type !== "slavery" && s.quote_en).sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
  const source = (s: Survivor) => [s.source_publisher, s.source_date].filter(Boolean).join(", ");
  const workers = people.filter((s) => s.trafficking_type === "labor");
  console.info("[animals] which data drives what");
  console.table({
    "fish: how many": { value: count, from: `/api/funnel → stages[id=estimated].value (${est ? num(est.value) : "unavailable"}) ÷ ${num(each)} people per fish` },
    "fish: the marked ones": { value: heavy, from: `facts.ts → CTDC_2026.documentsTaken (${num(CTDC_2026.documentsTaken)}) ÷ meansRecorded (${num(CTDC_2026.meansRecorded)})` },
    "birds: the ones that cannot fly": { value: cannotFly, from: `gsi2023.json → Israel prevalencePer1000 (${ilRate ?? "unavailable"}), rounded, out of ${THOUSAND} birds` },
    "birds: the words": { value: found?.value ?? "none", from: "/api/detected → Israel latest; israel.json → labor_trafficking_prosecutions.text" },
    "ants: the loaded ones": { value: loaded, from: `facts.ts → CTDC_2026.debtPct (${CTDC_2026.debtPct}%) of ${THOUSAND} ants` },
    "words on a marked fish or ant": { value: `${people.length} / ${workers.length}`, from: "/api/survivors (approved, public); ants use only trafficking_type = labor" },
  });
  /** the sentence under the plate, for each animal: what one creature is, and what the marked ones are */
  const SAY: Record<Kind, { he: string; en: string; src: string } | null> = {
    fish: est ? { he: `כל דג הוא בערך ${num(each)} בני אדם: ${num(est.value)} חיים בעבדות מודרנית בעולם. <em>הבהירים</em> לא מצליחים לברוח: ל־${Math.round(share * 100)} מכל 100 קורבנות שזוהו לקחו את המסמכים. שימו את העכבר על אחד מהם.`,
      en: `Each fish is about ${num(each)} people: ${num(est.value)} live in modern slavery worldwide. The bright ones cannot get away: ${Math.round(share * 100)} of every 100 identified victims had their documents taken. Put the mouse on one of them.`,
      src: `${est.source?.name ?? ""}, an estimate for ${est.year}. Documents: ${CTDC_2026.source}, ${CTDC_2026.years}, ${num(CTDC_2026.documentsTaken)} of ${num(CTDC_2026.meansRecorded)} records; a share of identified victims, drawn here on the estimate.` } : null,
    birds: ilRate && gsi ? { he: `${num(THOUSAND)} ציפורים הן ${num(THOUSAND)} תושבים בישראל. <em>${cannotFly}</em> לא מצליחות לעוף: ${ilRate.toFixed(1)} מכל ${num(THOUSAND)} חיים בעבדות מודרנית. שימו את העכבר על אחת מהן.`,
      en: `${num(THOUSAND)} birds are ${num(THOUSAND)} residents of Israel. ${cannotFly} cannot fly: ${ilRate.toFixed(1)} of every ${num(THOUSAND)} live in modern slavery. Put the mouse on one of them.`,
      src: `${gsi.source.credit}. An estimate for ${gsi.source.referenceYear}; ${ilRate.toFixed(1)} is drawn as ${cannotFly} birds.` } : null,
    ants: { he: `${num(THOUSAND)} נמלים הן קורבנות סחר שזוהו. <em>${Math.round(debt * 100)} מכל 100</em> סוחבות משא גדול מהן ולא יכולות לרוץ: שעבוד חוב. שימו את העכבר על אחת מהן.`,
      en: `${num(THOUSAND)} ants are identified victims of trafficking. ${Math.round(debt * 100)} of every 100 carry a load bigger than themselves and cannot run: debt bondage. Put the mouse on one of them.`,
      src: `${CTDC_2026.source}, ${CTDC_2026.years}: held by debt, out of the ${num(CTDC_2026.meansRecorded)} records where the means of control was recorded. Each ant is about ${num(Math.round(CTDC_2026.meansRecorded / THOUSAND))} records.` },
  };

  // ---- the plate
  let kind: Kind = (["fish", "birds", "ants"] as Kind[]).includes(params.get("animal") as Kind) ? (params.get("animal") as Kind) : "fish";
  let W = 0, H = 0, scale = 1, plate = { x: 0, y: 0, w: 0, h: 0 };
  let flow: Flow, water: Water, school: School | null = null, birds: Birds | null = null, ants: Ants | null = null;
  let sheets: Stamps[] = [], marked: Stamps[] = [], birdA: BirdStamps | null = null, birdB: BirdStamps | null = null, antA: AntStamps | null = null, antB: AntStamps | null = null;
  let lost = 0, boilAt = -1, shown = "", heldFish: Fish | null = null, heldAnt: Ant | null = null, onBird: { x: number; y: number } | null = null;
  const fctx = fishC.getContext("2d")!, wctx = waterC.getContext("2d")!;
  function say() {
    const s = SAY[kind];
    el("say").innerHTML = (s ? `<p class="sea__he">${s.he}</p><p class="sea__en">${esc(s.en)}</p><p class="sea__src">${esc(s.src)}</p>` : `<p class="sea__src">the figures for this plate could not be read, so nothing is drawn</p>`);
    for (const b of el("tabs").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
  }
  function build() {
    const look = LOOK[kind];
    for (const [k, v] of [["--ground", look.ground], ["--ink", look.ink], ["--mark", look.mark]] as const) host.style.setProperty(k, v);
    W = host.clientWidth; H = host.clientHeight;
    scale = Number(params.get("scale")) || Math.min(2, devicePixelRatio || 1);
    const mx = Math.max(40, Math.round(W * 0.04)), top = Math.max(70, Math.round(H * 0.095)), bottom = Math.max(140, Math.round(H * 0.2));
    plate = { x: mx, y: top, w: W - mx * 2, h: H - top - bottom };
    paperC.width = W * scale; paperC.height = H * scale; paperC.style.cssText = `left:0;top:0;width:${W}px;height:${H}px`;
    const pctx = paperC.getContext("2d")!; pctx.setTransform(scale, 0, 0, scale, 0, 0); paper(pctx, W, H, plate, look.ink, look.ground);
    for (const c of [waterC, fishC]) { c.width = plate.w * scale; c.height = plate.h * scale; c.style.cssText = `left:${plate.x}px;top:${plate.y}px;width:${plate.w}px;height:${plate.h}px`; }
    flow = new Flow(plate.w, plate.h); flow.update(0);
    school = null; birds = null; ants = null; heldFish = null; heldAnt = null; shown = ""; el("card").hidden = true; boilAt = -1;
    if (kind === "fish") {
      water = new Water(flow, Math.round((plate.w * plate.h) / 560));
      sheets = SIZES.map((s) => stamps(s, look.ink, scale)); marked = SIZES.map((s) => stamps(s, look.mark, scale));
      school = count ? new School(plate.w, plate.h, count, heavy, flow) : null;
      for (let i = 0; i < lost; i++) school?.loseOne();
    } else if (kind === "birds") {
      const size = Math.max(11, Math.min(17, plate.w / 125));
      birds = cannotFly ? new Birds(plate.w, plate.h, THOUSAND, cannotFly, size) : null;
      birdA = birdStamps(size, look.ink, scale); birdB = birdStamps(size * 1.7, look.mark, scale);
    } else {
      water = new Water(flow, Math.round((plate.w * plate.h) / 2600), 18, 9);
      const size = Math.max(15, Math.min(24, plate.w / 80));
      ants = new Ants(plate.w, plate.h, THOUSAND, loaded, flow);
      antA = antStamps(size, look.ink, false, scale); antB = antStamps(size * 1.15, look.mark, true, scale);
    }
    el("tabs").style.cssText = `right:${mx}px;bottom:${H - plate.y + 14}px`;
    el("hint").style.cssText = `left:${plate.x}px;bottom:${H - plate.y + 16}px`;
    el("say").style.cssText = `right:${mx}px;top:${plate.y + plate.h + 16}px`;
    el("live").style.cssText = `left:${plate.x}px;top:${plate.y + plate.h + 18}px`;
    say();
  }
  /** the back of the plate, redrawn a few times a second: water for the fish, wires and sky for the birds, trails for the ants */
  function back(time: number, boil: number) {
    const look = LOOK[kind];
    wctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (kind === "birds") {
      wctx.clearRect(0, 0, plate.w, plate.h);
      const lines = [], r = (n: number) => { const x = Math.sin(n * 91.7 + boil * 0.61) * 43758.5; return x - Math.floor(x); };
      for (let i = 0; i < 46; i++) { const y = (i + 0.5) * (plate.h / 46) + r(i) * 3, x0 = r(i + 100) * plate.w * 0.5 - 40, x1 = x0 + plate.w * (0.3 + r(i + 200) * 0.6); lines.push({ pts: [[x0, y], [(x0 + x1) / 2, y + r(i + 7) - 0.5], [x1, y]] as [number, number][], w: 0.5, a: 0.13 }); } // the sky
      drawLines(wctx, lines, look.ink); if (birds) drawLines(wctx, birds.wireLines(), look.ink);
    } else { flow.update(time * (kind === "ants" ? 0.012 : 0.03)); water.draw(wctx, look.ink); }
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
  const onTab = (event: MouseEvent) => { const b = (event.target as HTMLElement).closest<HTMLElement>("[data-kind]"); if (b && b.dataset.kind !== kind) { kind = b.dataset.kind as Kind; build(); } };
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
    if (!news) liveNote = `Live feed paused: the news could not be read at ${clock(new Date())}.`;
    else {
      for (const a of news.articles) { if (seen.has(a.url)) continue; seen.add(a.url); if (!first && a.relevance === "title") queue.push(a); }
      first = false;
      liveNote = __STATIC_DATA__ ? `News reports on trafficking in the 24 hours before this site was built: ${news.total} (GDELT). The public site does not update live.` : news.stale ? `Live feed paused: GDELT has not answered the data server. Last read ${clock(new Date())}.` : `Live: ${news.total} news reports on trafficking in the last 24 hours (GDELT), read ${clock(new Date())}. Among the fish, one leaves for each new report.`;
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
  function quoteCard(v: Survivor) {
    const c = (iso?: string | null) => (iso ? countryName(iso, "he", iso) : null), from = c(v.origin_country), held = c(v.held_in);
    return `<p class="sea__he">${v.quote_he ? `״${esc(v.quote_he)}״` : `<span dir="ltr">“${esc(v.quote_en!)}”</span>`}</p>${v.quote_he ? `<p class="sea__en">“${esc(v.quote_en!)}”</p>` : ""}
      <p class="sea__src">${esc([v.name, v.quote_he && v.quote_he_note ? v.quote_he_note : "", from ? `from ${countryName(v.origin_country!, "en", v.origin_country!)}` : "", held ? `held in ${countryName(v.held_in!, "en", v.held_in!)}` : "", source(v)].filter(Boolean).join(", "))}.</p>`;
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
    if (boil !== boilAt) { boilAt = boil; back(time, boil); }
    if (queue.length && now > eventUntil) {
      const a = queue.shift()!;
      if (school?.loseOne()) lost++;
      event = `<p><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc([a.sourceCountry ? `reported from ${a.sourceCountry}` : "", a.title, a.seenAt.slice(0, 10)].filter(Boolean).join(", "))}</a></p>`;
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
      else if (hand.on && est && school.fish.some((q) => q.state === "swim" && Math.hypot(q.x - hand.x, q.y - hand.y) < 22)) { small = true; html = `<p class="sea__he">דג אחד: בערך ${num(each)} בני אדם בעבדות מודרנית.</p><p class="sea__en">One fish: about ${num(each)} people in modern slavery.</p>`; }
      school.step(dt, time, hand);
      school.draw(fctx, scale, sheets, marked, boil);
    } else if (birds && birdA && birdB) {
      birds.step(dt, time, hand); birds.draw(fctx, scale, birdA, birdB, boil);
      // a thin ring around each bird that cannot lift, so it can be found among a thousand; the card stays while the mouse is anywhere near one
      fctx.setTransform(scale, 0, 0, scale, 0, 0); fctx.strokeStyle = look.mark; fctx.lineWidth = 1; fctx.globalAlpha = 0.75;
      for (const q of birds.stuck()) { fctx.beginPath(); fctx.arc(q.x + Math.sin(boil * 1.3 + q.x) * 0.5, q.y + Math.cos(boil * 1.9 + q.y) * 0.5, birds.size * 1.9, 0, 6.3); fctx.stroke(); }
      fctx.globalAlpha = 1;
      const near = hand.on ? birds.stuck().find((q) => Math.hypot(q.x - hand.x, q.y - hand.y) < (onBird && onBird.x === q.x ? 110 : 64)) ?? null : null;
      onBird = near;
      if (near) html = `<p class="sea__he">אחת מ־${cannotFly} מכל ${num(THOUSAND)}: חיה בעבדות מודרנית בישראל.${found?.value ? ` המדינה זיהתה ${num(found.value)} קורבנות ב־${found.year}.` : ""}${noCourt ? ` כתבי אישום על סחר לעבודת כפייה: 0, ארבע שנים ברצף.` : ""}</p>
        <p class="sea__en">One of ${cannotFly} in every ${num(THOUSAND)}: living in modern slavery in Israel.${found?.value ? ` The state detected ${num(found.value)} victims in ${found.year}.` : ""}${noCourt ? " Indictments for forced-labour trafficking: 0, four years in a row." : ""}</p>
        <p class="sea__src">${esc(gsi?.source.credit ?? "")}.${found?.value ? ` ${esc(detected?.sources?.[0]?.name ?? "UN SDG 16.2.2")}, ${found.year}.` : ""}${noCourt ? ` ${esc(court!.source)}.` : ""}</p>`;
      else if (hand.on && birds.anyNear(hand.x, hand.y, 14)) { small = true; html = `<p class="sea__he">ציפור אחת: תושב או תושבת אחת מתוך ${num(THOUSAND)} בישראל.</p><p class="sea__en">One bird: one resident in ${num(THOUSAND)} in Israel.</p>`; }
    } else if (ants && antA && antB) {
      const a = hand.on ? (heldAnt && Math.hypot(heldAnt.x - hand.x, heldAnt.y - hand.y) < 60 ? heldAnt : ants.loadedNear(hand.x, hand.y, 44)) : null;
      if (a !== heldAnt) { if (heldAnt) heldAnt.hold = false; heldAnt = a; if (a) a.hold = true; }
      ants.step(dt, hand); ants.draw(fctx, scale, antA, antB, boil);
      if (a && workers.length) html = quoteCard(workers[ants.ants.indexOf(a) % workers.length]!);
      else if (hand.on && ants.anyNear(hand.x, hand.y, 18)) { small = true; html = `<p class="sea__he">נמלה אחת: בערך ${num(Math.round(CTDC_2026.meansRecorded / THOUSAND))} קורבנות שזוהו.</p><p class="sea__en">One ant: about ${num(Math.round(CTDC_2026.meansRecorded / THOUSAND))} identified victims.</p>`; }
    }
    card(html, small);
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
    marked: () => (kind === "fish" ? school?.fish.filter((f) => f.heavy && f.state === "swim").map((f) => ({ x: f.x, y: f.y })) : kind === "birds" ? birds?.birds.filter((b) => b.stuck).map((b) => ({ x: b.px, y: b.py - 6 })) : ants?.ants.filter((a) => a.load).map((a) => ({ x: a.x, y: a.y })))?.map((p) => ({ x: p.x + plate.x, y: p.y + plate.y })) ?? [],
    state: () => ({ kind, card: el("card").hidden ? "" : el("card").innerText.replace(/\s+/g, " ").slice(0, 90), flying: birds?.birds.filter((b) => b.state !== "sit").length ?? null }),
  };

  return () => {
    closed = true; cancelAnimationFrame(raf); clearInterval(pollTimer); clearTimeout(resizeTimer);
    removeEventListener("resize", onResize);
    host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerdown", onMove); host.removeEventListener("pointerleave", onLeave);
    host.classList.remove("sea"); host.innerHTML = ""; host.removeAttribute("style");
  };
}

// sea.html is this piece on its own page (the projector opens it over the closing cards instead: screening/screen.ts).
// On the public site it carries the small menu to the other parts.
const own = document.getElementById("sea");
if (own) { void openSea(own); if (__STATIC_DATA__) void import("../ui/parts").then((m) => m.mountPartsMenu("animals")); }
