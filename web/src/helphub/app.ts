import "./helphub.css";

import { escapeHtml as e } from "../ui/dom";
import { dir, lang, setLang, tr, useEnglish } from "../ui/lang";
import { EN } from "../screening/en";
import { backOf, loadBacks } from "./backs";
import { ARRIVED, CATEGORIES, EXPRESS, FACTS, FICTION, INCLUDED, INSURANCE, NUDGES, POPULAR, RATE_CHIPS, RECRUIT_REFUND, REVIEWS, STAR_SHARES, TRACK, WORKERS, WORKER_QA, WORKER_REVIEWS, type Worker } from "./data";

/**
 * HelpHub: the app the viewer is handed at decision 2. It behaves like any delivery app (scroll,
 * pick a category, open a profile, add to the basket, pay). Paying is the vote "order"; the ✕ on
 * the paper strip above it is the vote "close the app".
 */
export interface HelpHub {
  destroy: () => void;
}

interface Options {
  /** the paper strip on top (decision 2 of 4). Without it the app runs alone, as a preview. */
  strip: boolean;
  onOrder: () => void;
  onClose: () => void;
  /** false: leave the page address alone (the after-film app has its own) */
  paths?: boolean;
  /** shows a strip that says HelpHub is not real, with a way back */
  exit?: () => void;
  /** start on a welcome screen that asks for the language, like a first launch */
  welcome?: boolean;
  /**
   * The app on its own, after the film. It looks and works like the real thing, real figures slide
   * in as notifications along the way, and then it stops: when the viewer tries to pay, when the
   * time is up, or when they press the small 404 tab. `onBreak` gets what they did while inside.
   */
  reality?: { limitSec: number; onBreak: (visit: Visit) => void };
}

/** What one viewer did inside the app. Counted on the phone, shown to them, sent nowhere. */
export interface Visit { why: "pay" | "time" | "tab"; seconds: number; opened: number; added: boolean; /** how many things the viewer turned over to see the real back */ flipped?: number }

const BASE = import.meta.env.BASE_URL;
const img = (key: string) => `${BASE}helphub/img/${key}.jpg`;
const shekel = (n: number) => `₪${n.toLocaleString("en-US")}`;

// Ploni Round is licensed: the files are copied into web/public/fonts/ on the machine that runs the
// screening and are never committed. Until they are there, a system face stands in.
const FONT_FILES: [number, string][] = [[400, "Regular"], [500, "Medium"], [600, "DemiBold"], [700, "Bold"], [800, "UltraBold"]];
function loadFont() {
  if (document.getElementById("h-font")) return;
  const style = document.createElement("style");
  style.id = "h-font";
  style.textContent = FONT_FILES.map(([weight, name]) => `@font-face { font-family: "Ploni Round"; font-weight: ${weight}; font-display: swap; src: url("${BASE}fonts/PloniRoundAAA-${name}.woff2") format("woff2"); }`).join("\n");
  document.head.append(style);
}

const ICONS: Record<string, string> = {
  home: `<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>`,
  search: `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`,
  bag: `<path d="M6 7h12l1 13H5zM9 7V6a3 3 0 0 1 6 0v1"/>`,
  user: `<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`,
  heart: `<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>`,
  pin: `<path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>`,
  back: `<path d="M5 12h14M13 6l6 6-6 6"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  id: `<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8.5 16.5a3.5 3.5 0 0 1 7 0"/>`,
  bed: `<path d="M3 18v-7h14a4 4 0 0 1 4 4v3M3 14h18M3 18v2M21 18v2M7 11V9"/>`,
  plane: `<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2 3.5 7.5l6.2 3.3-2.7 2.7-2.3-.4-1 1 3.200 1.800 1.800 3.200 1-1-.4-2.300 2.700-2.700 3.300 6.200z"/>`,
  refresh: `<path d="M20 12a8 8 0 1 1-2.600-5.900M20 4v5h-5"/>`,
};
const icon = (name: string, size = 22) => `<svg class="h-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ""}</svg>`;
const stars = (n: number) => `<span class="h-stars" aria-label="${n} מתוך 5">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
const worker = (id: string): Worker => WORKERS.find((w) => w.id === id) ?? WORKERS[0]!;

type Route = { name: "welcome" } | { name: "search" } | { name: "orders" } | { name: "account" } | { name: "home" } | { name: "cat"; key: string } | { name: "worker"; id: string } | { name: "cart" } | { name: "track" } | { name: "rate" } | { name: "closed" };

export function mountHelpHub(host: HTMLElement, { strip, onOrder, onClose, paths = true, exit, welcome = false, reality }: Options): HelpHub {
  loadFont();
  useEnglish(EN);
  const cart = { id: "maria", express: false, keepDocs: true, refund: true, insurance: false };
  let ordered = false;
  let delivered = false;
  let picked = new Set<string>(["התלוננה"]);
  const stack: Route[] = [{ name: welcome ? "welcome" : "home" }];
  const liked = new Set<string>();
  let query = "";
  // the visit: what the viewer does in here, for the moment the app stops
  const opened = new Set<string>();
  let added = false;
  let since = 0;
  let broken = false;
  let clock = 0;
  const told = new Set<string>();
  const here = () => stack[stack.length - 1]!;
  // the hidden back (after the film only): hold anything, or tap its small 404, and it turns over (backs.ts)
  const flippable = Boolean(reality);
  const flip = (id: string) => (flippable ? ` data-flip="${id}"` : "");
  const mark = (id: string) => (flippable ? `<span class="h-flipmark" role="button" tabindex="0" data-flipnow="${id}" aria-label="${lang === "en" ? "What is behind this" : "מה מאחורי זה"}">404</span>` : "");
  let flipped = 0, pausedMs = 0, pausedAt = 0;
  if (flippable) void loadBacks();
  const entryPath = location.pathname + location.search;

  host.innerHTML = tr(`<div class="h-root" dir="${dir}">
    ${strip ? `<div class="h-strip"><div class="h-strip__cell"><span class="h-strip__label">החלטה מס׳ 2 / 4</span><span class="h-strip__text">גללו. בחרו. הזמינו, או סגרו.</span></div>
      <div class="h-strip__cell h-strip__cell--clock"><span class="h-strip__label">נסגר בעוד</span><span class="h-strip__clock" id="left">00:45</span></div>
      <button class="h-strip__close" data-go="closed">✕ לסגור</button></div>` : ""}
    ${exit ? `<div class="h-strip h-strip--exit"><div class="h-strip__cell"><span class="h-strip__label">404: אדם לא נמצא</span><span class="h-strip__text">HelpHub אינה אמיתית. היא חלק מהסרט.</span></div>
      <button class="h-strip__close" data-exit>✕ חזרה</button></div>` : ""}
    <div class="h-view" id="h-view"></div>
    ${reality ? `<div class="h-push" id="h-push" hidden></div><button class="h-tab" data-break aria-label="404">404</button><div class="h-back" id="h-back" hidden></div>` : ""}</div>`);
  const view = host.querySelector<HTMLElement>("#h-view")!;

  // ---- screens

  const nav = (active: string) => `<nav class="h-nav">${[["home", "בית", "home"], ["search", "חיפוש", "search"], ["bag", "הזמנות", "orders"], ["user", "פרופיל", "account"]]
    .map(([ic, label, go]) => `<button class="h-nav__item${ic === active ? " h-nav__item--on" : ""}" data-go="${go}">${icon(ic!, 24)}<span>${label}</span></button>`).join("")}</nav>`;

  function home(): string {
    const stat = (f: { figure: string; text: string }) => `<div class="h-why__stat"><b>${e(f.figure)}</b><span>${e(f.text)}</span></div>`;
    return `<div class="h-pad">
      <header class="h-top"><div><span class="h-top__label">משלוח אל</span><span class="h-top__addr">${icon("pin", 18)} דירה 12, מנהטן ▾</span></div><span class="h-logo">HelpHub</span></header>
      <button class="h-search" data-go="search">${icon("search", 20)}<span>חפשו עזרה לבית, לעסק, לחווה...</span></button>
      <section class="h-promo"${flip("promo")}>${mark("promo")}<div class="h-promo__text"><b>משלוח חינם</b><span>מכל אזורי המשבר.<br />השבוע בלבד.</span><em>קוד: NOEXIT</em></div><img src="${img("suitcase")}" alt="" /></section>
      <div class="h-dots"><i></i><i></i><i></i></div>
      <div class="h-title"><h2>קטגוריות</h2><button data-go="cat:clean">הכל</button></div>
      <div class="h-cats">${CATEGORIES.map((c) => `<button class="h-cat" style="background:${c.tint}" data-go="cat:${c.key}"${flip(`cat:${c.key}`)}>${mark(`cat:${c.key}`)}<span class="h-cat__text"><b>${e(c.name)}</b><small>${e(`${FICTION.available[c.key] ?? ""} ${c.unit}`.trim())}</small></span><img src="${img(c.key)}" alt="" loading="lazy" /></button>`).join("")}</div>
      <section class="h-why"><h2>למה HelpHub?</h2><div class="h-why__row">${stat(FACTS.people)}${stat(FACTS.profit)}${stat(FACTS.prosecutions)}</div>
        <p class="h-why__src">*${e(FACTS.people.source)} · ${e(FACTS.profit.source)} · ${e(FACTS.prosecutions.source)}</p></section>
      <div class="h-title"><h2>הכי מדורגים השבוע</h2><button data-go="cat:clean">הכל</button></div></div>
      <div class="h-rail">${WORKERS.slice(0, 4).map((w) => `<button class="h-top-card" data-go="worker:${w.id}"${flip(`worker:${w.id}`)}><span class="h-top-card__img">${mark(`worker:${w.id}`)}<img src="${img(w.id)}" alt="" loading="lazy" /><i class="h-like${liked.has(w.id) ? " h-like--on" : ""}" data-like="${w.id}">${icon("heart", 18)}</i></span>
        <b>${e(w.name)}, ${w.age}</b><span>${e(w.from)}</span><span class="h-rate">★ ${w.rating} <small>(${w.reviews})</small></span><em>${e(w.tags[0] ?? "")}</em></button>`).join("")}</div>
      <div class="h-pad"><div class="h-title"><h2>הגיעו היום</h2></div>
      ${ARRIVED.map((a) => `<button class="h-arrived" data-go="worker:${a.id}"${flip(`arrived:${a.img}`)}>${mark(`arrived:${a.img}`)}<img src="${img(a.img)}" alt="" loading="lazy" /><span><b>${e(a.name)}</b><small>${e(a.line)}</small></span><em>זמינ/ה עכשיו</em></button>`).join("")}
      <p class="h-winter">מבצע חורף: שעות נוספות ללא תוספת תשלום</p></div>${nav("home")}`;
  }

  function category(key: string): string {
    const c = CATEGORIES.find((x) => x.key === key) ?? CATEGORIES[0]!;
    return `<div class="h-pad">
      <header class="h-bar"><button class="h-backbtn" data-back aria-label="חזרה">${icon("back", 24)}</button><h1>${e(c.name)}</h1></header>
      <p class="h-sub">${e([`${FICTION.available[c.key] ?? ""} ${c.unit}`.trim(), "משלוח תוך 72 שעות"].filter(Boolean).join(" · "))}</p></div>
      <div class="h-chips"><span class="h-chip h-chip--on">⚙ סינון</span><span class="h-chip h-chip--on">24/7</span><span class="h-chip h-chip--on">לא דובר/ת אנגלית</span><span class="h-chip">מסמכים באחסון</span></div>
      <div class="h-pad"><div class="h-sort"><span>מיון: מומלץ ▾</span><em>4 סינונים פעילים</em></div>
      ${WORKERS.map(card).join("")}
      <p class="h-foot">*השכר מקוזז מחוב הגיוס והטיסה עד לסגירתו המלאה.</p></div>`;
  }

  function card(w: Worker): string {
    return `<article class="h-worker" data-go="worker:${w.id}"${flip(`worker:${w.id}`)}>${mark(`worker:${w.id}`)}
        <div class="h-worker__main"><span class="h-worker__img"><img src="${img(w.id)}" alt="" loading="lazy" />${w.badge ? `<i>${e(w.badge)}</i>` : ""}</span>
          <div class="h-worker__body"><b>${e(w.name)}, ${w.age}</b><small>${e(w.from)} · ${e(w.line)}</small><span class="h-rate">★ ${w.rating} <b>(${w.reviews} ביקורות)</b></span>
            <span class="h-tags">${w.tags.map((t) => `<i>${e(t)}</i>`).join("")}</span><small class="h-worker__fee">דמי תיווך</small><span class="h-worker__price"><b>${shekel(w.price)}</b><small>שכר: מקוזז מהחוב*</small></span></div>
          <button class="h-add" data-add="${w.id}" aria-label="הוספה לסל">${icon("plus", 22)}</button></div>
        <p class="h-worker__ship">משלוח: 72 שעות · אין החזרות לאחר פתיחה</p></article>`;
  }

  // ---- screens every delivery app has: first launch, search, orders, account

  function welcomeScreen(): string {
    const pick = (l: "he" | "en", label: string) => `<button class="h-langpick${lang === l ? " h-langpick--on" : ""}" data-lang="${l}" lang="${l}">${label}</button>`;
    return `<div class="h-welcome"><span class="h-logo h-logo--big">HelpHub</span>
      <p class="h-welcome__line">עזרה לבית, לעסק ולחווה. עד הדלת.</p>
      <div class="h-welcome__lang">${pick("he", "עברית")}${pick("en", "English")}</div>
      <button class="h-pay h-pay--center" data-go="home"><span>כניסה כאורח/ת</span></button>
      <p class="h-foot h-foot--center">בכניסה את/ה מאשר/ת את תנאי השימוש.</p></div>`;
  }

  const found = () => {
    const q = query.trim();
    if (!q) return [];
    const has = (text: string) => tr(text).toLowerCase().includes(q.toLowerCase()) || text.includes(q);
    return WORKERS.filter((w) => has(w.name) || has(w.from) || has(w.line) || w.tags.some(has) || has(w.skills ?? ""));
  };
  const results = () => {
    const list = found();
    if (!query.trim()) return `<h2>חיפושים פופולריים</h2><div class="h-ratechips h-ratechips--start">${POPULAR.map((t, i) => `<button class="h-chip" data-popular="${i}">${e(t)}</button>`).join("")}</div>`;
    return list.length ? `<p class="h-sub h-sub--gap">${list.length} תוצאות</p>${list.map(card).join("")}` : `<p class="h-empty">לא נמצאו תוצאות. נסו ״24/7״.</p>`;
  };
  function search(): string {
    return `<div class="h-pad"><header class="h-bar"><button class="h-backbtn" data-back aria-label="חזרה">${icon("back", 24)}</button><h1>חיפוש</h1></header>
      <label class="h-search h-search--input">${icon("search", 20)}<input id="h-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="שם, מדינה, תכונה..." value="${e(query)}" /></label>
      <div id="h-results">${results()}</div></div>${nav("search")}`;
  }

  function orders(): string {
    const w = worker(cart.id);
    return `<div class="h-pad"><header class="h-bar"><h1>ההזמנות שלי</h1></header>
      ${ordered ? `<button class="h-arrived" data-go="track"><img src="${img(w.id)}" alt="" /><span><b>${e(w.name)}, ${w.age}</b><small>בדרך אלייך</small></span><em>מעקב</em></button>`
        : added ? `<button class="h-arrived" data-go="cart"><img src="${img(w.id)}" alt="" /><span><b>${e(w.name)}, ${w.age}</b><small>מחכה בסל</small></span><em>לסל</em></button>`
        : `<p class="h-empty">עוד אין הזמנות.<br />${FICTION.available.clean} זמינים עכשיו.</p><button class="h-pay h-pay--center" data-go="cat:clean"><span>להתחיל להזמין</span></button>`}</div>${nav("bag")}`;
  }

  function account(): string {
    const row = (title: string, text: string, attr = "") => `<button class="h-row" ${attr}><span><b>${title}</b><small>${text}</small></span><em>‹</em></button>`;
    return `<div class="h-pad"><header class="h-bar"><h1>פרופיל</h1></header>
      <div class="h-agent h-agent--me"><i></i><span><b>אורח/ת</b><small>חשבון ללא הרשמה</small></span></div>
      ${row("כתובות", "דירה 12, מנהטן")}${row("אמצעי תשלום", "לא נשמר אמצעי תשלום")}
      ${row("שמורים", liked.size ? `${liked.size} שמורים` : "עוד לא שמרת אף אחד")}
      ${row("שפת האפליקציה", lang === "he" ? "עברית" : "English", `data-lang="${lang === "he" ? "en" : "he"}"`)}
      ${row("עזרה", "צ׳אט עם סוכן, 24/7")}${row("תנאי שימוש", "אין החזרות לאחר פתיחה")}</div>${nav("user")}`;
  }

  function profile(id: string): string {
    const w = worker(id);
    return `<div class="h-hero"><img src="${img(w.id)}" alt="" /><button class="h-hero__btn h-hero__btn--back" data-back aria-label="חזרה">${icon("back", 22)}</button><span class="h-hero__btn h-like${liked.has(w.id) ? " h-like--on" : ""}" data-like="${w.id}">${icon("heart", 20)}</span></div>
      <div class="h-sheet h-pad"><i class="h-grip"></i>
        <h1 class="h-name">${e(w.name)}, ${w.age}</h1><p class="h-sub">${e(w.from)} · ${e(w.skills ?? w.line)}</p>
        <p class="h-sub"><b class="h-rate">★ ${w.rating}</b> · ${w.reviews} ביקורות · 6 משפחות לפניך</p>
        <div class="h-oks"><span>✓ זמינה 24/7</span><span>✓ שקטה</span><span>✓ לא יוצאת</span><span>✓ לא דוברת אנגלית</span></div>
        <hr /><h2>מה כלול</h2>
        ${INCLUDED.map((x) => `<div class="h-incl"><i>${icon(x.icon, 20)}</i><span><b>${e(x.title)}</b><small>${e(x.text)}</small></span></div>`).join("")}
        <hr /><div class="h-title"><h2>ביקורות</h2><button>הכל (${w.reviews})</button></div>
        <div class="h-score"><div class="h-score__big"><b>${w.rating}</b>${stars(5)}<small>${w.reviews} ביקורות</small></div>
          <div class="h-score__bars">${STAR_SHARES.map((p, i) => `<span><i>${5 - i}</i><em><u style="width:${p}%"></u></em></span>`).join("")}</div></div>
        ${(WORKER_REVIEWS[w.id] ?? REVIEWS.map((r) => ({ ...r, helpful: 0, reply: null }))).map((r, i) => { const id = `review:${WORKERS.indexOf(w) * 4 + i}`; return `<div class="h-review"${flip(id)}>${mark(id)}${stars(r.stars)}<p>${e(r.text)}</p><small>${e(r.by)}</small>
          ${r.reply ? `<div class="h-reply"><b>תשובה מ־HelpHub</b><span>${e(r.reply)}</span></div>` : ""}
          <span class="h-helpful">👍 מועיל (${r.helpful})</span></div>`; }).join("")}
        <hr /><h2>שאלות ותשובות</h2>
        ${(WORKER_QA[w.id] ?? []).map((x) => `<div class="h-qa"><p><b>ש:</b> ${e(x.q)}</p><p><b>ת:</b> ${e(x.a)}</p><small>HelpHub</small></div>`).join("")}
        <hr /><h2>לקוחות שהזמינו גם</h2></div>
      <div class="h-rail">${WORKERS.filter((o) => o.id !== w.id).map((o) => `<button class="h-top-card" data-go="worker:${o.id}"${flip(`worker:${o.id}`)}><span class="h-top-card__img">${mark(`worker:${o.id}`)}<img src="${img(o.id)}" alt="" loading="lazy" /></span>
        <b>${e(o.name)}, ${o.age}</b><span>${e(o.from)}</span><span class="h-rate">★ ${o.rating}</span></button>`).join("")}</div><div class="h-pad h-pad--end">
      <div class="h-cta"><button class="h-pay" data-add="${w.id}"><span>הוספה לסל</span><b>${shekel(w.price)}</b></button></div>`;
  }

  function total(): number {
    return worker(cart.id).price + (cart.express ? EXPRESS : 0) - (cart.refund ? RECRUIT_REFUND : 0);
  }

  function basket(): string {
    const w = worker(cart.id);
    const ship = (express: boolean, title: string, text: string) => `<button class="h-ship${cart.express === express ? " h-ship--on" : ""}" data-ship="${express ? 1 : 0}"><i></i><span><b>${title}</b><small>${text}</small></span></button>`;
    const toggle = (key: "keepDocs" | "refund" | "insurance", title: string, text: string, good: boolean) => `<button class="h-toggle" data-toggle="${key}" aria-pressed="${cart[key]}"><span><b>${title}</b><small class="${good ? "h-good" : ""}">${text}</small></span><i></i></button>`;
    const line = (label: string, value: string) => `<div class="h-line"><span>${label}</span><span dir="ltr">${value}</span></div>`;
    return `<div class="h-pad"><header class="h-bar"><button class="h-backbtn" data-back aria-label="חזרה">${icon("back", 24)}</button><h1>הסל שלך</h1></header>
      <div class="h-item"><img src="${img(w.id)}" alt="" /><span><b>${e(w.name)}, ${w.age}</b><small>ניקיון ומשק בית · 24/7</small><span class="h-item__row"><b>${shekel(w.price)}</b><small>כמות: 1</small></span></span></div>
      <h2>אפשרויות משלוח</h2>${ship(false, "רגיל · 72 שעות", "חינם מאזורי משבר")}${ship(true, "מהיר · 24 שעות", shekel(EXPRESS))}
      <h2>שירותים נוספים</h2>
      ${toggle("keepDocs", "שמירת המסמכים אצלך", `מומלץ · ${FICTION.documentsShare} מהלקוחות בוחרים`, true)}
      ${toggle("refund", "החזר עלויות גיוס מהשכר", `מוריד את המחיר ב־${shekel(RECRUIT_REFUND)}`, true)}
      ${toggle("insurance", "ביטוח בריאות לעובד", `${shekel(INSURANCE)} לחודש`, false)}
      <hr />${line("דמי תיווך", shekel(w.price))}${line("משלוח", cart.express ? shekel(EXPRESS) : "חינם")}${cart.refund ? line("החזר גיוס מהשכר", `−${shekel(RECRUIT_REFUND)}`) : ""}
      <div class="h-line h-line--total"><span>סה״כ</span><span dir="ltr">${shekel(total())}</span></div>
      <p class="h-foot h-foot--center">אין החזרות לאחר פתיחת האריזה.</p></div>
      <div class="h-cta"><button class="h-pay" data-order><span>לתשלום</span><b>${shekel(total())}</b></button></div>`;
  }

  function track(): string {
    const w = worker(cart.id);
    const at = delivered ? 3 : 2;
    return `<div class="h-map"><i style="inset:8% 44% auto auto;width:40%;height:28%"></i><i style="inset:4% auto auto 6%;width:38%;height:22%"></i><i style="inset:auto auto 4% 2%;width:42%;height:36%"></i><i style="inset:auto 8% 12% auto;width:30%;height:26%"></i>
        <svg viewBox="0 0 390 420" preserveAspectRatio="none" aria-hidden="true"><path d="M72 96 C150 150 170 220 312 278" /></svg>
        <span class="h-map__pin h-map__pin--to" style="left:18%;top:23%"></span><span class="h-map__tag" style="left:8%;top:13%">מנהטן · דירה 12</span>
        <span class="h-map__plane" style="left:46%;top:45%">✈</span>
        <span class="h-map__pin" style="left:80%;top:66%"></span><span class="h-map__tag" style="left:74%;top:71%">מנילה</span></div>
      <div class="h-sheet h-sheet--track h-pad"><i class="h-grip"></i><h1 class="h-name h-name--small">${e(w.name)} בדרך אלייך</h1><p class="h-sub">הגעה משוערת: יום חמישי, 14:00</p>
        <ol class="h-steps">${TRACK.map((s, i) => `<li class="${i <= at ? "h-step--done" : ""}"><b>${e(s.title)}</b>${s.text ? `<small>${e(s.text)}</small>` : ""}</li>`).join("")}</ol>
        <div class="h-agent"><i></i><span><b>רוני · הסוכן שלך</b><small>★ ${FICTION.agentRating} · זמין בצ׳אט</small></span><em>צ׳אט</em></div>
        ${delivered ? `<button class="h-pay h-pay--center" data-go="rate"><span>לדרג את ${e(w.name)}</span></button>` : ""}</div>`;
  }

  function rate(): string {
    const w = worker(cart.id);
    return `<div class="h-rateback"></div><div class="h-sheet h-sheet--rate h-pad"><i class="h-grip"></i><img class="h-avatar" src="${img(w.id)}" alt="" />
      <h1 class="h-name h-name--small">איך הייתה ${e(w.name)}?</h1><p class="h-sub">הדירוג שלך עוזר למשפחות אחרות לבחור.</p>
      <p class="h-bigstars">${stars(4)}</p>
      <div class="h-ratechips">${RATE_CHIPS.map((c) => `<button class="h-chip${picked.has(c) ? " h-chip--on" : ""}" data-chip="${RATE_CHIPS.indexOf(c)}">${e(c)}</button>`).join("")}</div>
      <button class="h-pay h-pay--center" data-go="home"><span>להחליף בדגם חדש</span></button><button class="h-link" data-go="track">להזמין שוב את ${e(w.name)}</button></div>`;
  }

  const closed = () => `<div class="h-closed"><div class="h-closed__card"><span class="h-strip__label">החלטה מס׳ 2 / 4</span><p>סגרתם את האפליקציה.</p><small>מחכים לשאר החדר.</small><button data-reopen>לפתוח שוב</button></div></div>`;

  function draw(keepScroll = false) {
    const r = here();
    const top = view.scrollTop;
    view.dataset.screen = r.name;
    view.innerHTML = tr(r.name === "welcome" ? welcomeScreen() : r.name === "search" ? search() : r.name === "orders" ? orders() : r.name === "account" ? account() : r.name === "home" ? home() : r.name === "cat" ? category(r.key) : r.name === "worker" ? profile(r.id) : r.name === "cart" ? basket() : r.name === "track" ? track() : r.name === "rate" ? rate() : closed());
    view.scrollTop = keepScroll ? top : 0;
    if (r.name === "worker") opened.add(r.id);
    if (reality && r.name !== "welcome") {
      if (!since) {
        since = Date.now(); clock = window.setTimeout(() => stop("time"), reality.limitSec * 1000);
        // once: how to turn things over
        window.setTimeout(() => {
          const box = host.querySelector<HTMLElement>("#h-push");
          if (!box || broken || !box.hidden || flipped) return;
          box.innerHTML = lang === "en" ? `<i>404</i><span><b>Hold any listing to see what is behind it.</b><small>Or tap the small 404 in its corner.</small></span>` : `<i>404</i><span><b>החזיקו כל כרטיס כדי לראות מה מאחוריו.</b><small>או הקישו על ה־404 הקטן שבפינה שלו.</small></span>`;
          box.hidden = false;
          window.setTimeout(() => { box.hidden = true; }, 7000);
        }, 3500);
      }
      nudge(r.name);
    }
    const path = r.name === "cat" ? `c/${r.key}` : r.name === "worker" ? `w/${r.id}` : r.name === "home" ? "" : r.name;
    if (paths) history.replaceState(null, "", `/p/helphub${path ? `/${path}` : ""}${location.search}`);
  }

  // ---- the real world, getting in (only when the app runs on its own after the film)

  let pushTimer = 0;
  function nudge(at: string) {
    const n = NUDGES.find((x) => x.at === at);
    const box = host.querySelector<HTMLElement>("#h-push");
    if (!n || !box || told.has(at) || broken) return;
    told.add(at);
    clearTimeout(pushTimer);
    // a beat after the screen opens, like a notification that just arrived
    pushTimer = window.setTimeout(() => {
      box.innerHTML = tr(`<i>404</i><span><b>${e(n.text)}</b><small>${e(n.source)}</small></span>`);
      box.hidden = false;
      pushTimer = window.setTimeout(() => { box.hidden = true; }, 6500);
    }, 900);
  }

  /** The app stops. A short jolt, then the caller takes the screen. */
  function stop(why: Visit["why"]) {
    if (!reality || broken) return;
    broken = true;
    clearTimeout(clock);
    clearTimeout(pushTimer);
    const visit: Visit = { why, seconds: since ? Math.round((Date.now() - since) / 1000) : 0, opened: opened.size, added, flipped };
    host.querySelector(".h-root")?.classList.add("h-root--break");
    window.setTimeout(() => reality.onBreak(visit), 900);
  }

  function go(to: string) {
    const [name, arg] = to.split(":");
    if (name === "closed") onClose();
    const route: Route = name === "cat" ? { name, key: arg ?? "clean" } : name === "worker" ? { name, id: arg ?? "maria" } : name === "home" ? { name } : ({ name } as Route);
    // the four tabs are roots: they replace what was open instead of piling up
    if (route.name === "home" || route.name === "search" || route.name === "orders" || route.name === "account") stack.length = 0;
    if (stack.length === 0 && route.name !== "home") stack.push({ name: "home" });
    stack.push(route);
    draw();
  }

  // ---- turning things over
  const backBox = () => host.querySelector<HTMLElement>("#h-back");
  async function openBack(id: string) {
    const box = backBox();
    if (!box || broken || !box.hidden) return;
    flipped++;
    // the clock stops while the back is read
    if (clock && reality) { clearTimeout(clock); clock = 0; pausedAt = Date.now(); }
    box.hidden = false;
    box.innerHTML = `<div class="h-back__card"><p class="h-back__src">…</p></div>`;
    await loadBacks();
    const [kind, arg] = id.split(":");
    const name = kind === "worker" ? worker(arg ?? "").name : undefined;
    const back = backOf(id, { name });
    const en = lang === "en";
    box.innerHTML = `<div class="h-back__card" role="dialog" aria-modal="true" aria-label="404">
      <header class="h-back__head"><span>404</span><b>${en ? "Behind it" : "מאחורי זה"}</b></header>
      ${back ? `<h2 class="h-back__title">${e(back.title)}</h2>${back.body}<p class="h-back__src">${e(back.source)}</p>${back.link ? `<a class="h-back__link" href="${e(back.link.href)}" target="_blank" rel="noopener">${e(back.link.label)}</a>` : ""}`
        : `<p class="h-back__lead">${en ? "The data behind this could not be read right now." : "לא הצלחנו לקרוא את הנתונים שמאחורי זה כרגע."}</p>`}
      <button class="h-back__close" data-backclose>${en ? "Turn it back" : "להפוך בחזרה"}</button></div>`;
    box.querySelector<HTMLElement>("[data-backclose]")?.focus();
  }
  function closeBack() {
    const box = backBox();
    if (!box || box.hidden) return;
    box.hidden = true;
    box.innerHTML = "";
    if (reality && pausedAt && !broken) {
      const now = Date.now();
      pausedMs += now - pausedAt; pausedAt = 0;
      clock = window.setTimeout(() => stop("time"), Math.max(1500, reality.limitSec * 1000 - (now - since - pausedMs)));
    }
  }
  // holding: a long press on anything that has a back
  let hold = 0, holdAt: [number, number] = [0, 0], swallow = false;
  const onDown = (event: PointerEvent) => {
    const el = flippable && !broken ? (event.target as HTMLElement).closest<HTMLElement>("[data-flip]") : null;
    if (!el) return;
    holdAt = [event.clientX, event.clientY];
    clearTimeout(hold);
    el.classList.add("h-holding");
    hold = window.setTimeout(() => { el.classList.remove("h-holding"); swallow = true; void openBack(el.dataset.flip!); }, 550);
  };
  const cancelHold = () => { clearTimeout(hold); host.querySelectorAll(".h-holding").forEach((x) => x.classList.remove("h-holding")); };
  const onMoveHold = (event: PointerEvent) => { if (Math.hypot(event.clientX - holdAt[0], event.clientY - holdAt[1]) > 10) cancelHold(); };
  const onMenu = (event: Event) => { if (flippable && (event.target as HTMLElement).closest("[data-flip]")) event.preventDefault(); };
  const onKey = (event: KeyboardEvent) => {
    const m = (event.target as HTMLElement).closest<HTMLElement>("[data-flipnow]");
    if (m && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); event.stopPropagation(); void openBack(m.dataset.flipnow!); }
    else if (event.key === "Escape") closeBack();
  };

  let timer = 0;
  const onClick = (event: Event) => {
    const t = event.target as HTMLElement;
    if (broken) return;
    if (swallow) { swallow = false; event.preventDefault(); return; } // the click that ends a long press
    if (t.closest("[data-backclose]") || t.matches("#h-back")) { closeBack(); return; }
    if (t.closest("#h-back")) return;
    const flipNow = t.closest<HTMLElement>("[data-flipnow]");
    if (flipNow) { void openBack(flipNow.dataset.flipnow!); return; }
    if (t.closest("[data-exit]")) { exit?.(); return; }
    if (t.closest("[data-break]")) { stop("tab"); return; }
    if (t.closest("#h-push")) { (t.closest("#h-push") as HTMLElement).hidden = true; return; }
    const lng = t.closest<HTMLElement>("[data-lang]");
    if (lng) { setLang(lng.dataset.lang as "he" | "en"); return; }
    const like = t.closest<HTMLElement>("[data-like]");
    if (like) { const id = like.dataset.like!; if (liked.has(id)) liked.delete(id); else liked.add(id); like.classList.toggle("h-like--on", liked.has(id)); return; }
    const popular = t.closest<HTMLElement>("[data-popular]");
    if (popular) { query = tr(POPULAR[Number(popular.dataset.popular)] ?? ""); draw(); return; }
    const add = t.closest<HTMLElement>("[data-add]");
    if (add) { cart.id = add.dataset.add!; added = true; go("cart"); return; }
    if (t.closest("[data-back]")) { if (stack.length > 1) stack.pop(); draw(); return; }
    if (t.closest("[data-reopen]")) { stack.pop(); if (!stack.length) stack.push({ name: "home" }); draw(); return; }
    const ship = t.closest<HTMLElement>("[data-ship]");
    if (ship) { cart.express = ship.dataset.ship === "1"; draw(true); return; }
    const toggle = t.closest<HTMLElement>("[data-toggle]");
    if (toggle) { const k = toggle.dataset.toggle as "keepDocs" | "refund" | "insurance"; cart[k] = !cart[k]; draw(true); return; }
    const chip = t.closest<HTMLElement>("[data-chip]");
    if (chip) { const c = RATE_CHIPS[Number(chip.dataset.chip)] ?? ""; if (picked.has(c)) picked.delete(c); else picked.add(c); picked = new Set(picked); draw(true); return; }
    if (t.closest("[data-order]")) {
      if (reality) { stop("pay"); return; } // nobody is delivered: this is where the app ends
      ordered = true;
      onOrder();
      stack.length = 0;
      stack.push({ name: "home" }, { name: "track" });
      draw();
      // the order "arrives" a few seconds later, and asks to be rated like any delivery
      clearTimeout(timer);
      timer = window.setTimeout(() => { delivered = true; if (here().name === "track") draw(true); }, 6000);
      return;
    }
    const link = t.closest<HTMLElement>("[data-go]");
    if (link) go(link.dataset.go!);
  };
  const onInput = (event: Event) => {
    const input = event.target as HTMLInputElement;
    if (input.id !== "h-q") return;
    query = input.value;
    const box = host.querySelector("#h-results");
    if (box) box.innerHTML = tr(results()); // only the list is redrawn, so the keyboard stays open
  };
  host.addEventListener("click", onClick);
  host.addEventListener("input", onInput);
  host.addEventListener("pointerdown", onDown);
  host.addEventListener("pointermove", onMoveHold);
  host.addEventListener("pointerup", cancelHold);
  host.addEventListener("pointercancel", cancelHold);
  host.addEventListener("contextmenu", onMenu);
  host.addEventListener("keydown", onKey);
  draw();

  return {
    destroy() {
      clearTimeout(timer);
      clearTimeout(clock);
      clearTimeout(pushTimer);
      host.removeEventListener("click", onClick);
      host.removeEventListener("input", onInput);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointermove", onMoveHold);
      host.removeEventListener("pointerup", cancelHold);
      host.removeEventListener("pointercancel", cancelHold);
      host.removeEventListener("contextmenu", onMenu);
      host.removeEventListener("keydown", onKey);
      clearTimeout(hold);
      host.innerHTML = "";
      if (paths) history.replaceState(null, "", entryPath.startsWith("/p/helphub") ? `/p${location.search}` : entryPath);
    },
  };
}
