import "../styles/fonts.css";
import "./card.css";

import { type Choice, type RoomState } from "../../../src/screening/protocol";
import { mountHelpHub, type HelpHub } from "../helphub/app";
import { byId, escapeHtml as e } from "../ui/dom";
import { lang, setLang, tr, useEnglish, type Lang } from "../ui/lang";
import { EN } from "./en";
import { drawPens, penCircle } from "./pen";
import { clockText, connect } from "./socket";

/**
 * The viewer's phone during the screening. It only draws what the room says: join, then the
 * waiting card while the film runs. (Decision cards, HelpHub, summary and testimonies come next.)
 */
useEnglish(EN);
const app = byId("app");
const room = (new URLSearchParams(location.search).get("room") ?? "").toUpperCase();

// The seat belongs to this tab: a reload or a reconnect is the same viewer. Nothing else is kept.
const SEAT_KEY = "404.seat";
let seat = sessionStorage.getItem(SEAT_KEY);
if (!seat) {
  seat = crypto.getRandomValues(new Uint32Array(2)).join("-");
  sessionStorage.setItem(SEAT_KEY, seat);
}

/** /p/helphub with no room: the app alone, to look at it outside a screening */
const preview = !room && location.pathname.includes("/helphub");
let hub: HelpHub | null = null;
const hubHost = document.createElement("div");
document.body.append(hubHost);

let state: RoomState | null = null;
/** what this viewer chose on the open vote (that vote is known by its closing time), and whether they pressed "I'm in" */
let wanted: { n: number; deadline: number | null; choice: Choice } | null = null;
let wantIn = false;
let screenOn: "on" | "off" | "unsupported" = "off";
let drawn = "";
/** the decision this phone has already buzzed for, so a redraw does not buzz again */
let buzzed = 0;
/** set for one render after a tap: the ink circle draws itself */
let drawing = false;

if (preview) hub = mountHelpHub(hubHost, { strip: false, onOrder: () => {}, onClose: () => {} });

const link = connect({
  role: "phone",
  params: { room, seat },
  onState: (next) => {
    // a vote or "I'm in" sent while the line was down (a locked phone, a weak network) is sent again
    // as soon as the server answers, so it is never lost without the viewer knowing
    if (wanted && next.phase === "decision" && next.n === wanted.n && next.deadline === wanted.deadline && next.you && next.you.votes[wanted.n - 1] !== wanted.choice) {
      link.send({ t: "vote", n: wanted.n, choice: wanted.choice });
      next.you.votes[wanted.n - 1] = wanted.choice;
    }
    if (wantIn && next.you && !next.you.entered) link.send({ t: "enter" });
    state = next;
    offline(false);
    render();
  },
  onProblem: (problem) => {
    if (preview) return;
    if (problem === "offline") offline(true);
    else lost();
  },
});

addEventListener("pointerdown", () => { armHaptic(); if (state?.you?.entered) armSound(); });

const pad = (n: number) => String(n).padStart(2, "0");

function head(no: string): string {
  return `<header class="k-head"><p class="k-head__title">404<br />אדם<br />לא נמצא</p><span class="k-head__no">${e(no)}</span></header>`;
}
const foot = `<footer class="k-foot"><span>אין שמות. אין שמירה.</span><span class="k-foot__brand">HELPHUB</span></footer>`;
const cell = (label: string, value: string, cls = "") => `<div class="k-cell"><span class="k-label">${e(label)}</span><p class="k-value ${cls}">${value}</p></div>`;

function lost() {
  app.innerHTML = tr(`<section class="k-card">${head("404")}
    <div class="k-cell k-cell--grow"><span class="k-label">תקלה</span><p class="k-value">ההקרנה לא נמצאה.</p><p class="k-note">סרקו שוב את הקוד שעל המסך.</p></div>${foot}</section>`);
}

function offline(on: boolean) {
  let bar = document.getElementById("offline");
  if (!bar) {
    bar = document.createElement("p");
    bar.id = "offline";
    bar.className = "k-offline";
    bar.textContent = tr("אין חיבור. מנסה שוב…");
    document.body.append(bar);
  }
  bar.hidden = !on;
}

// ---- keep the screen on (needs https; on plain http the phone has to be kept awake by hand)
let lock: WakeLockSentinel | null = null;
async function keepAwake() {
  if (!("wakeLock" in navigator)) {
    screenOn = "unsupported";
    return;
  }
  try {
    lock = await navigator.wakeLock.request("screen");
    screenOn = "on";
    lock.addEventListener("release", () => { screenOn = "off"; });
  } catch {
    screenOn = "unsupported";
  }
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && state?.you?.entered) void keepAwake().then(render);
});

const SCREEN_TEXT = { on: "דולק", off: "ייכבה לבד", unsupported: "כבו נעילה אוטומטית" };

// ---- screens

function joinCard(s: RoomState): string {
  const n = s.you?.seat ?? 0;
  return `<section class="k-card">${head(pad(n).padStart(4, "0"))}
    <div class="k-row k-lang"><span class="k-label">${lang === "he" ? "שפה · Language" : "Language · שפה"}</span>${(["he", "en"] as Lang[]).map((l) =>
      `<button class="k-lang__pick" data-lang="${l}" lang="${l}"><span class="k-lang__text">${l === "he" ? "עברית" : "English"}${l === lang ? penCircle(l === "he" ? 71 : 72) : ""}</span></button>`).join("")}</div>
    <div class="k-row">${cell("צופה מס׳", String(n), "k-value--big")}</div>
    <div class="k-row">${cell("הקרנה", e(s.room))}${cell("טלפונים בחדר", String(s.connected))}</div>
    <div class="k-cell k-cell--grow"><span class="k-label">הוראות</span>
      <p class="k-value">השאירו את המסך דולק.<br />הסרט ייעצר ארבע פעמים, והטלפון ישאל אתכם מה לעשות.</p></div>
    <button class="k-action" id="enter">אני בפנים</button>${foot}</section>`;
}

function steps(s: RoomState): string {
  return `<div class="k-steps">${s.decisions.map((d, i) => {
    const done = s.results[i] !== null && s.results[i] !== undefined;
    const now = s.phase === "decision" && s.n === d.n;
    return `<div class="k-step${done ? " k-step--done" : ""}${now ? " k-step--now" : ""}">
      <span class="k-step__no">${d.n}${done ? penCircle(d.n) : ""}</span>
      <span class="k-step__key">${e(d.key)}</span>
      <span class="k-step__mark">${done ? "✓" : now ? "עכשיו" : ""}</span></div>`;
  }).join("")}</div>`;
}

/** The app's address, carrying this viewer's four choices and the room's. They travel after the #, which is never sent to a server. */
function appLink(s: RoomState): string {
  const code = (list: (Choice | null)[]) => list.map((v) => (v === null ? "-" : String(v))).join("");
  return `${s.appUrl}?lang=${lang}#c=${code(s.you?.votes ?? [])}&r=${code(s.results)}`;
}

/** The testimonies page, in this viewer's language, carrying the same choices on to the app it links to. */
function testimoniesLink(s: RoomState): string {
  return `${s.testimoniesUrl}?lang=${lang}${appLink(s).slice(appLink(s).indexOf("#"))}`;
}

function waitingCard(s: RoomState): string {
  const over = s.phase === "summary" || s.phase === "voices";
  const status =
    s.phase === "join" ? "הסרט עוד לא התחיל"
    : s.phase === "decision" ? "הסרט נעצר"
    : s.phase === "summary" || s.phase === "voices" ? "הסרט נגמר"
    : s.clock.running ? "הסרט רץ" : "הסרט בהפסקה";
  return `<section class="k-card">${head(pad(s.you?.seat ?? 0).padStart(4, "0"))}
    <div class="k-row">${cell("מצב", status)}${cell("שעון הסרט", `<span id="clock">${clockText(s, link.now())}</span>`, "k-value--clock")}</div>
    <div class="k-row"><div class="k-cell" style="padding-bottom:6px"><span class="k-label">החלטות</span></div></div>
    ${steps(s)}
    <div class="k-cell k-cell--grow"><span class="k-label">הוראות</span>
      <p class="k-value">${over ? "הסרט נגמר. האנשים האמיתיים והמספרים מחכים כאן." : "הסתכלו על המסך הגדול.<br />כשהסרט ייעצר, הטלפון ירטוט."}</p></div>
    ${over && s.testimoniesUrl ? `<a class="k-action k-action--link" href="${e(testimoniesLink(s))}">לעדויות ולנתונים</a>` : ""}
    ${over && s.appUrl ? `<a class="k-action k-action--link k-action--second" href="${e(appLink(s))}">לפתוח את האפליקציה</a>
      <div class="k-row"><div class="k-cell"><p class="k-note" style="margin:0">הבחירות שלך ו־HelpHub. נשארת אצלך גם אחרי ההקרנה.</p></div></div>` : ""}
    <div class="k-row">${cell("צופה מס׳", String(s.you?.seat ?? ""))}${cell("בחדר", String(s.entered))}${cell("מסך", SCREEN_TEXT[screenOn])}</div>${foot}</section>`;
}

/** The film has stopped. Two options; the default is already circled in pencil; a tap circles in ink. */
function decisionCard(s: RoomState): string {
  const d = s.decisions[(s.n ?? 1) - 1]!;
  const mine = s.you?.votes[d.n - 1] ?? null;
  const option = (i: Choice) => {
    const circle = mine === i ? penCircle(d.n * 10 + i, { draw: drawing }) : mine === null && i === d.def ? penCircle(d.n * 10 + 5, { pencil: true }) : "";
    return `<button class="k-option${mine === i ? " k-option--mine" : ""}" data-choice="${i}">
      <span class="k-label">${i === 0 ? "א" : "ב"}${i === d.def ? " · אם לא תבחרו" : ""}</span>
      <span class="k-option__text">${e(d.options[i])}${circle}</span></button>`;
  };
  return `<section class="k-card k-card--decision">${head(`04${pad(d.n)}`)}
    <div class="k-row">${cell("החלטה מס׳", `${d.n} / ${s.decisions.length}`)}${cell("נסגר בעוד", `<span id="left"></span>`, "k-value--clock")}</div>
    <div class="k-cell k-cell--grow"><span class="k-label">תיאור</span><p class="k-value k-value--question">${e(d.question)}</p></div>
    ${option(0)}${option(1)}${foot}</section>`;
}

// When the film stops the paper flashes to ink, and Android phones vibrate. An iPhone does not let
// a web page vibrate it on its own; it only allows a small tap in the hand at the moment a finger
// touches the screen, so that is used to confirm the viewer's choice.
let hapticLabel: HTMLLabelElement | null = null;
function armHaptic() {
  if (hapticLabel) return;
  hapticLabel = document.createElement("label");
  hapticLabel.style.cssText = "position:fixed;inset:auto auto 0 0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
  hapticLabel.setAttribute("aria-hidden", "true");
  hapticLabel.innerHTML = `<input type="checkbox" switch tabindex="-1" />`;
  document.body.append(hapticLabel);
}

// The sound when the film stops: two soft bell notes, like a message arriving. A browser only
// allows sound after a tap, so it is switched on by the "I'm in" button. On an iPhone the page asks
// to be treated like a music app, so the silent switch does not mute it (Safari 16.4 and later);
// for older iPhones a silent sound file on a loop has the same effect, and keeps the sound awake
// through the quiet stretches of the film. The volume buttons still decide how loud it is.
let audio: AudioContext | null = null;
let keepAlive: HTMLAudioElement | null = null;

/** Half a second of silence as a sound file, built here so nothing has to be downloaded. */
function silence(): string {
  const rate = 8000, samples = rate / 2, bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (at: number, word: string) => { for (let i = 0; i < word.length; i++) bytes[at + i] = word.charCodeAt(i); };
  text(0, "RIFF"); view.setUint32(4, 36 + samples, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate, true);
  view.setUint16(32, 1, true); view.setUint16(34, 8, true); text(36, "data"); view.setUint32(40, samples, true);
  bytes.fill(128, 44);
  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
}

function armSound() {
  try {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    if (!keepAlive) {
      keepAlive = new Audio(silence());
      keepAlive.loop = true;
      keepAlive.setAttribute("playsinline", "");
    }
    void keepAlive.play().catch(() => {});
    audio ??= new AudioContext();
    void audio.resume();
  } catch { /* no sound on this phone */ }
}
// coming back from the lock screen or another app: switch the sound on again
document.addEventListener("visibilitychange", () => { if (!document.hidden && audio) { void audio.resume(); void keepAlive?.play().catch(() => {}); } });

function chime() {
  if (!audio) return;
  void audio.resume();
  // two notes, the second higher: each a pure tone with a quiet overtone, fading like a small bell
  [[0, 784], [0.18, 1175]].forEach(([at, hz]) => {
    for (const [mult, level] of [[1, 0.35], [2, 0.08]] as const) {
      const tone = audio!.createOscillator();
      const gain = audio!.createGain();
      const t = audio!.currentTime + at!;
      tone.type = "sine";
      tone.frequency.value = hz! * mult;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      tone.connect(gain).connect(audio!.destination);
      tone.start(t);
      tone.stop(t + 0.95);
    }
  });
}

function buzz(n: number) {
  if (buzzed === n) return;
  buzzed = n;
  navigator.vibrate?.([220, 90, 220]); // Android
  chime();
  document.body.classList.remove("k-flash");
  void document.body.offsetWidth;
  document.body.classList.add("k-flash");
}

function render() {
  if (!state) return;
  const deciding = state.phase === "decision" && state.n !== null;
  // the code is on the big screen: this phone goes to the same page, once (so "back" does not bounce)
  if (state.phase === "voices" && state.testimoniesUrl && state.you?.entered && !sessionStorage.getItem("404.sent")) {
    sessionStorage.setItem("404.sent", "1");
    location.href = testimoniesLink(state);
    return;
  }
  if (state.phase === "join") sessionStorage.removeItem("404.sent");
  // decision 2 is not a card: the phone becomes the HelpHub app until the vote closes
  const inApp = deciding && state.decisions[state.n! - 1]?.app === "helphub";
  if (inApp && !hub) {
    const n = state.n!;
    const vote = (choice: Choice) => {
      link.send({ t: "vote", n, choice });
      wanted = { n, deadline: state?.deadline ?? null, choice };
      if (state?.you) state.you.votes[n - 1] = choice;
    };
    hub = mountHelpHub(hubHost, { strip: true, onOrder: () => vote(0), onClose: () => vote(1) });
    buzz(n);
    tick();
  } else if (!inApp && hub && !preview) {
    hub.destroy();
    hub = null;
  }
  if (inApp) return;
  const html = deciding ? decisionCard(state) : state.you?.entered ? waitingCard(state) : joinCard(state);
  if (deciding) buzz(state.n!);
  else buzzed = 0;
  // the clock ticks on its own; only redraw the card when something else changed
  const key = html.replace(/<span id="clock">[^<]*<\/span>/, "").replaceAll(" k-pen--draw", "");
  if (key === drawn) return;
  drawn = key;
  app.innerHTML = tr(html);
  drawPens(app);
  drawing = false;
  for (const el of app.querySelectorAll<HTMLElement>("[data-lang]")) el.addEventListener("click", () => setLang(el.dataset.lang as Lang));
  tick();
  for (const el of app.querySelectorAll<HTMLButtonElement>("[data-choice]")) {
    el.addEventListener("click", () => {
      if (!state?.you || state.n === null) return;
      const choice = Number(el.dataset.choice) as Choice;
      if (state.you.votes[state.n - 1] === choice) return;
      hapticLabel?.click(); // inside a tap an iPhone does allow the small tap in the hand
      link.send({ t: "vote", n: state.n, choice });
      wanted = { n: state.n, deadline: state.deadline, choice };
      // draw the circle now; the server's next state confirms it
      state.you.votes[state.n - 1] = choice;
      state.you.entered = true;
      drawing = true;
      render();
    });
  }
  document.getElementById("enter")?.addEventListener("click", () => {
    link.send({ t: "enter" });
    wantIn = true;
    armHaptic();
    armSound();
    void keepAwake().then(render);
  });
}

function tick() {
  if (!state) return;
  const clock = document.getElementById("clock");
  if (clock) clock.textContent = clockText(state, link.now());
  const left = document.getElementById("left");
  if (left && state.deadline) left.textContent = `00:${pad(Math.max(0, Math.ceil((state.deadline - link.now()) / 1000)))}`;
}
setInterval(tick, 250);
