import "../styles/fonts.css";
import "./card.css";
import "./screen.css";

import qrcode from "qrcode-generator";
import { decisionOf, mediaUrl, problems, type Graph } from "../../../src/screening/graph";
import { type Choice, type RoomState } from "../../../src/screening/protocol";
import { byId, escapeHtml as e } from "../ui/dom";
import { loadOutroData, outroCards, type OutroCard } from "./outro";
import { drawPens, penCircle } from "./pen";
import { connect } from "./socket";
import { connectLocal, setLocalGraph, type LocalLink } from "./local";
import { mountPartsMenu, PUBLIC } from "../ui/parts";

/**
 * The projector. Before the film: the code to scan. Then the film: ONE main file that plays
 * straight through. At each decision's time (/film/graph.json) it freezes on that frame, the card
 * comes up and the room votes. The answer either lets the main film go on, or plays a short
 * alternative clip on top of it and then returns to the main film at the time the graph gives. (Subtitles are part of the picture, in both.)
 * When the main film ends the song starts in the same instant and the closing cards run (outro.ts).
 * Keys, for the presenter: Enter starts the film, Space pauses and resumes it, 1 / 2 choose for the
 * room at a decision, S closes the vote now. They also work with no network: the page then decides
 * on its own and tells the server when the line is back.
 */
const app = byId("app");
/** watch.html: one viewer alone, no server. The page runs the room itself and the viewer chooses by clicking. */
const SOLO = document.documentElement.dataset.solo !== undefined;
const BASE = import.meta.env.BASE_URL;
/** where a film file is: from the screening server, or next to the page on the public site */
const media = (src: string) => (SOLO ? BASE + src : mediaUrl(src));
const key = new URLSearchParams(location.search).get("key") ?? "";
const RESULT_MS = 3200;
/** every switch between the main film and a clip, and every stop, fades the sound for this long */
const FADE_SEC = 0.08;

let state: RoomState | null = null;
let drawn = "";
/** after a vote closes, its card stays up for a moment with the room's choice circled */
let shown: { n: number; until: number } | null = null;
let marks: [number, number] = [0, 0];

// ---- the film
const main = byId("video") as HTMLVideoElement;
const layer = byId("branches");
const song = byId("song") as HTMLAudioElement;
const note = byId("note");
let graph: Graph | null = null;
let graphWrong: string[] = [];

interface Clip {
  el: HTMLVideoElement; resumeAt: number;
  /** loaded far enough to play through without waiting */
  ready: boolean;
  /** its last 80 ms are fading out */
  fading: boolean;
  /** the main film, paused and silent underneath, already stands on the frame it returns to */
  parked: boolean;
}
/** the alternative clips, by decision number and option: loaded at start, paused on their first frame */
const clips = new Map<string, Clip>();
/** every switch, with the exact frame times: read it in the browser console as __swaps */
const swaps: { what: string; at: number; frame: number; wall: number }[] = [];
(window as unknown as { __swaps: typeof swaps }).__swaps = swaps;
const note404 = (what: string, at: number) => { swaps.push({ what, at: Math.round(at * 1000) / 1000, frame: Math.round(at * (graph?.main.fps ?? 24) * 100) / 100, wall: Math.round(performance.now()) }); };

/** idle: before the film. main: the main film is playing. held: frozen at a decision. branch: an alternative clip is playing. outro: the song and the closing cards. */
let mode: "idle" | "main" | "held" | "branch" | "outro" = "idle";
let heldN: number | null = null;
let active: Clip | null = null;
/** decisions the film has already stopped for. Decision 3's clip returns to the very moment it left, so the time alone cannot tell. */
const asked = new Set<number>();
let jumpSeen: number | null = null;
/** answers this page had to give alone (no network); they win over the server's */
const local: (Choice | null)[] = [null, null, null, null];
let trouble = "";
let quiet = false;
let outroStart = 0;
let cards: OutroCard[] = [];
let cardNow = -1;
let toldVoices = false;

async function loadGraph() {
  try {
    const raw = (await (await fetch(SOLO ? `${BASE}film/graph.json` : "/film/graph.json", { cache: "no-store" })).json()) as Graph & { error?: string[] };
    graphWrong = raw.error ?? problems(raw);
    graph = graphWrong.length ? null : raw;
  } catch {
    graphWrong = ["אין גישה ל-graph.json"];
  }
  setLocalGraph(graph);
  if (graph) prepare(graph);
  drawn = "";
  render();
  sync();
  notes();
}

/** Point the players at the files. Everything is loaded before it is needed, so a switch is instant. */
function prepare(g: Graph) {
  const src = media(g.main.src);
  if (main.getAttribute("src") !== src) main.src = src;
  if (g.outro && song.getAttribute("src") !== media(g.outro.audio)) song.src = media(g.outro.audio);
  const wanted = new Set<string>();
  for (const d of g.decisions) d.options.forEach((o, i) => {
    if (o.action !== "branch" || !o.branch) return;
    const id = `${d.n}:${i}`;
    wanted.add(id);
    const url = media(o.branch);
    let clip = clips.get(id);
    if (!clip || clip.el.getAttribute("src") !== url) {
      clip?.el.remove();
      const el = Object.assign(document.createElement("video"), { className: "s-video s-video--clip", preload: "auto", playsInline: true, src: url });
      layer.append(el);
      clip = { el, resumeAt: o.resumeAtSec ?? d.atSec, ready: false, fading: false, parked: false };
      clips.set(id, clip);
      const made = clip;
      el.addEventListener("canplaythrough", () => { made.ready = true; notes(); }, { once: true });
      if (ac) wire(el);
      el.addEventListener("ended", () => { if (active?.el === el) backToMain(); });
      el.addEventListener("error", () => {
        trouble = `הקליפ ${o.branch} חסר או לא נפתח. ממשיכים בסרט הראשי.`;
        notes();
        if (active?.el === el) backToMain();
      });
    }
    clip.resumeAt = o.resumeAtSec ?? d.atSec;
  });
  for (const [id, clip] of clips) if (!wanted.has(id)) { clip.el.remove(); clips.delete(id); }
}

const link = (SOLO ? connectLocal : connect)({
  role: "screen",
  params: { key },
  onState: (next) => {
    if (next.phase === "join") {
      local.fill(null);
      if (state && state.phase !== "join") void loadGraph(); // a reset: the file may have been edited
    }
    // the server opened this vote (again): whatever this page decided alone no longer counts
    if (next.phase === "decision" && next.n !== null && !(state?.phase === "decision" && state.n === next.n)) local[next.n - 1] = null;
    // tell the server what this page decided while the line was down
    local.forEach((choice, i) => {
      if (choice === null || next.phase === "join" || next.results[i] === choice) return;
      if (next.phase === "decision" && next.n !== i + 1) return;
      if (next.sound === false) return;
      link.send({ t: "cmd", cmd: "decide", n: i + 1, choice });
    });
    if (state?.phase === "decision" && state.n !== null && next.phase !== "decision" && next.results[state.n - 1] !== null) hold(state.n);
    // the film is starting: read the graph again first, as the server just did
    const starting = state?.phase === "join" && next.phase !== "join";
    const was = state?.sound;
    state = next;
    // this page became (or stopped being) the one projector with sound
    if (was !== next.sound) { for (const el of [main, song, ...[...clips.values()].map((c) => c.el)]) el.muted = true; const el = heard(); if (el && !second()) el.muted = quiet; }
    render();
    if (starting) void loadGraph();
    else sync();
  },
  onProblem: (problem) => {
    if (problem === "key") app.innerHTML = `<p class="s-status">פתחו את הקישור שמודפס בטרמינל (‎/film?key=…)</p>`;
  },
});

function hold(n: number) {
  shown = { n, until: Date.now() + RESULT_MS };
  setTimeout(() => { render(); sync(); }, RESULT_MS + 30);
}

const resultOf = (n: number): Choice | null => local[n - 1] ?? state?.results[n - 1] ?? null;

/** Another projector page was open first: this one plays without sound and leaves the room's commands to the first. */
const second = () => state?.sound === false;
/** the one player that may be heard right now */
const heard = (): HTMLMediaElement | null => (mode === "main" ? main : mode === "branch" ? active?.el ?? null : mode === "outro" ? song : null);

// ---- sound: every stop and switch is a short fade, done by the browser's audio engine so it is
// smooth to the sample. The engine may only start after a click or a key on the page (Enter, which
// starts the film, is one); until then the plain volume is used.
const fades = new Map<HTMLMediaElement, number>();
let ac: AudioContext | null = null;
const gains = new Map<HTMLMediaElement, GainNode>();
function wire(el: HTMLMediaElement) {
  if (!ac || gains.has(el)) return;
  const gain = ac.createGain();
  ac.createMediaElementSource(el).connect(gain).connect(ac.destination);
  gains.set(el, gain);
}
function armAudio() {
  try {
    ac ??= new AudioContext();
    void ac.resume();
    wire(main);
    for (const clip of clips.values()) wire(clip.el);
  } catch { /* no audio engine: the plain volume still works */ }
}
/** set the loudness now */
function level(el: HTMLMediaElement, to: number) {
  const gain = gains.get(el);
  cancelAnimationFrame(fades.get(el) ?? 0);
  if (gain && ac) { gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.setValueAtTime(to, ac.currentTime); el.volume = 1; }
  else el.volume = to;
}
function fade(el: HTMLMediaElement, to: number, sec = FADE_SEC) {
  const gain = gains.get(el);
  if (gain && ac) {
    const now = ac.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(to, now + Math.max(0.005, sec));
    return;
  }
  cancelAnimationFrame(fades.get(el) ?? 0);
  const from = el.volume, t0 = performance.now();
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / (Math.max(0.005, sec) * 1000));
    el.volume = Math.min(1, Math.max(0, from + (to - from) * k));
    if (k < 1) fades.set(el, requestAnimationFrame(step));
  };
  step();
}

/** Stop a player and make sure it cannot be heard: paused, loudness zero, and muted. */
function silence(el: HTMLMediaElement) {
  el.pause();
  level(el, 0);
  el.muted = true;
}

/** Start a player. Sound needs one click or key on this page first; without it the film plays silent. */
function start(el: HTMLMediaElement) {
  el.muted = quiet || second();
  el.play().catch((error: DOMException) => {
    if (error.name !== "NotAllowedError" || el.muted) return;
    quiet = true;
    el.muted = true;
    void el.play().catch(() => {});
    notes();
  });
}

function playMain() {
  mode = "main";
  active = null;
  preFade = 0;
  main.playbackRate = 1;
  level(main, 0);
  start(main);
  fade(main, 1);
  look();
}

/** The film reached a decision: freeze on exactly that frame and ask the room. */
function reach(n: number) {
  if (!graph || !state) return;
  const d = decisionOf(graph, n)!;
  asked.add(n);
  const choice = resultOf(n);
  if (choice !== null) { // already answered (the page was reloaded, or the presenter chose ahead)
    if (d.options[choice]!.action === "branch") { silence(main); heldN = n; mode = "held"; go(); }
    return;
  }
  // stop, then stand on the decision's own frame (a millisecond inside it, so rounding cannot pick the frame before)
  silence(main);
  main.currentTime = d.atSec + 0.001;
  note404(`decision ${n}: main film frozen`, d.atSec);
  mode = "held";
  heldN = n;
  look();
  report();
  if (link.online()) {
    if (!second() && !(state.phase === "decision" && state.n === n)) link.send({ t: "cmd", cmd: "open", n });
  } else {
    state = { ...state, phase: "decision", n, deadline: link.now() + d.timeoutSec * 1000, tally: [0, 0] };
    render();
  }
}

/** The room has answered the decision the film is frozen on: go on, or play its clip first. */
function go() {
  if (!graph || heldN === null) return;
  const n = heldN;
  const choice = resultOf(n) ?? 0;
  heldN = null;
  const clip = clips.get(`${n}:${choice}`);
  if (!clip) return playMain();
  mode = "branch";
  active = clip;
  clip.fading = clip.parked = false;
  // one player at a time: the main film is stopped and silent for as long as the clip plays
  silence(main);
  level(clip.el, 0);
  start(clip.el);
  fade(clip.el, 1);
  // the clip covers the film only once it has really drawn a frame, so nothing empty is ever shown.
  // Only then is the main film (stopped, silent, hidden under the clip) moved to the frame it returns to.
  const show = (t: number) => {
    if (active !== clip) return;
    clip.el.style.opacity = "1";
    note404(`decision ${n}: clip on screen, its frame`, t);
    silence(main);
    main.currentTime = clip.resumeAt + 0.001;
    clip.parked = true;
  };
  if ("requestVideoFrameCallback" in clip.el) clip.el.requestVideoFrameCallback((_now, meta) => show(meta.mediaTime));
  else show(0);
  look();
}

/**
 * The clip is over: it is stopped and silenced, and only then does the main film start, from the
 * frame it was parked on. The clip's last frame stays up until the film has drawn a frame of its own.
 */
function backToMain() {
  const clip = active;
  if (!clip) return playMain();
  const last = clip.el.currentTime;
  const t0 = performance.now();
  silence(clip.el);
  if (!clip.parked || main.seeking) main.currentTime = clip.resumeAt + 0.001;
  playMain();
  const away = (t: number) => {
    clip.el.style.opacity = "0";
    clip.el.currentTime = 0;
    clip.fading = clip.parked = false;
    note404(`clip ended at its ${last.toFixed(3)} s: main film on screen ${Math.round(performance.now() - t0)} ms later (asked for ${clip.resumeAt})`, t);
  };
  if ("requestVideoFrameCallback" in main) main.requestVideoFrameCallback((_now, meta) => away(meta.mediaTime));
  else setTimeout(() => away((main as HTMLVideoElement).currentTime), 60);
}

function stopClips() {
  for (const clip of clips.values()) { silence(clip.el); clip.el.style.opacity = "0"; if (clip.el.currentTime) clip.el.currentTime = 0; clip.fading = clip.parked = false; }
  active = null;
  main.playbackRate = 1;
}

/** The film is over (or the presenter ended it): the song starts at once, and the closing cards run. */
function startOutro(at = 0) {
  mode = "outro";
  heldN = null;
  silence(main);
  stopClips();
  outroStart = performance.now() - at * 1000;
  cardNow = -1;
  outroSeen = 0;
  toldVoices = false;
  if (song.getAttribute("src")) {
    try { song.currentTime = at; } catch { /* not loaded yet */ }
    song.volume = 1;
    start(song);
  }
  look();
  if (state && state.phase !== "summary" && state.phase !== "voices" && state.phase !== "join") {
    if (link.online()) { if (!second()) link.send({ t: "cmd", cmd: "summary" }); }
    else { state = { ...state, phase: "summary", outroAt: link.now() }; }
  }
  render();
}
main.addEventListener("ended", () => { if (mode === "main") startOutro(); });
main.addEventListener("error", () => {
  if (!main.getAttribute("src")) return;
  trouble = `הסרט הראשי חסר או לא נפתח (web/public/${graph?.main.src ?? ""}).`;
  notes();
});

/** which layers are on screen */
function look() {
  document.body.dataset.mode = mode;
}

/** Tell the server where the film is, so the presenter's page shows it and a reload returns to it. */
function report() {
  if (!second() && (mode === "main" || mode === "held" || mode === "branch")) link.send({ t: "cmd", cmd: "at", pos: Math.round(main.currentTime * 1000) / 1000 });
}
setInterval(() => { if (mode === "main") report(); }, 1000);

/** Bring the film in line with the room: called on every state, and when a result card comes down. */
function sync() {
  if (!state || !graph) return;
  const s = state;
  const first = jumpSeen === null;
  if (first) jumpSeen = s.jump?.id ?? 0;
  else if (!s.jump) jumpSeen = 0; // the room was reset: its next "restart from N" counts from one again
  else if (s.jump && s.jump.id !== jumpSeen) {
    // "restart from decision N": a few seconds before it, with that vote and the later ones still to come
    jumpSeen = s.jump.id;
    const d = decisionOf(graph, s.jump.n);
    if (d) {
      stopClips();
      song.pause();
      shown = null;
      asked.clear();
      for (const other of graph.decisions) if (other.n < d.n) asked.add(other.n);
      local.fill(null);
      main.currentTime = Math.max(0, d.atSec - 4);
      playMain();
      render();
    }
  }
  if (s.phase === "join") {
    main.pause();
    stopClips();
    song.pause();
    if (main.currentTime) main.currentTime = 0;
    asked.clear();
    mode = "idle";
    heldN = null;
    look();
    return notes();
  }
  if (s.phase === "summary" || s.phase === "voices") {
    // the page was reloaded during the closing cards, or the presenter ended the film by hand
    if (mode !== "outro") startOutro(s.outroAt ? Math.max(0, (link.now() - s.outroAt) / 1000) : 0);
    return notes();
  }
  if (mode === "outro") { song.pause(); mode = "idle"; } // the presenter went back into the film
  if (s.phase === "decision") {
    // a vote opened by the presenter, or a page opened in the middle of one: stand on that frame
    if (heldN !== s.n || mode !== "held") {
      const d = decisionOf(graph, s.n);
      main.pause();
      stopClips();
      if (d) { main.currentTime = d.atSec + 0.001; asked.add(d.n); for (const other of graph.decisions) if (other.n < d.n) asked.add(other.n); }
      mode = "held";
      heldN = s.n;
      look();
    }
    return notes();
  }
  if (shown && Date.now() < shown.until) return; // the result is still on screen
  if (mode === "held") {
    if (heldN !== null && resultOf(heldN) !== null) go();
    return notes();
  }
  if (mode === "idle") {
    // the start of the film, or this page was reloaded in the middle of it
    const pos = Math.min(s.pos, graph.main.durationSec - 0.5);
    asked.clear();
    for (const d of graph.decisions) if (d.atSec < pos - 0.05 || resultOf(d.n) !== null) asked.add(d.n);
    const on = graph.decisions.find((d) => Math.abs(d.atSec - pos) <= 0.05 && resultOf(d.n) !== null);
    main.currentTime = pos;
    if (on) { heldN = on.n; mode = "held"; look(); go(); } // reloaded while its clip was playing: play the clip again
    else playMain();
    if (!s.clock.running) { (active?.el ?? main).pause(); }
    return notes();
  }
  const el = active?.el ?? main;
  if (s.clock.running && el.paused && !el.ended) start(el);
  else if (!s.clock.running && !el.paused) el.pause();
  notes();
}

// ---- watching the film's time. Each frame the browser draws reports its own time, so the film
// stops on the decision's frame and not a few frames later.
function frameAt(t: number) {
  if (mode !== "main" || !graph) return;
  const half = 0.5 / (graph.main.fps ?? 24);
  const d = graph.decisions.find((x) => !asked.has(x.n));
  if (d && t >= d.atSec - half) reach(d.n);
}
if ("requestVideoFrameCallback" in main) {
  const each = (_now: number, meta: { mediaTime: number }) => { frameAt(meta.mediaTime); main.requestVideoFrameCallback(each); };
  main.requestVideoFrameCallback(each);
}
main.addEventListener("timeupdate", () => frameAt(main.currentTime));

let preFade = 0;
function loop() {
  requestAnimationFrame(loop);
  if (!graph) return;
  if (mode === "main" && !main.paused) {
    frameAt(main.currentTime - 0.5 / (graph.main.fps ?? 24)); // for browsers that do not report frames
    // fade the sound out over the last moment before the film freezes
    const d = graph.decisions.find((x) => !asked.has(x.n));
    const left = d ? d.atSec - main.currentTime : 1;
    if (d && left < FADE_SEC && left > 0 && preFade !== d.n && resultOf(d.n) === null) { preFade = d.n; fade(main, 0, left); }
  }
  if (mode === "branch" && active) {
    const clip = active, el = clip.el;
    const left = (el.duration || 1e9) - el.currentTime;
    // the clip's sound goes down over its last 80 ms; the film's comes up only after the clip has stopped
    if (left < FADE_SEC && !clip.fading) { clip.fading = true; fade(el, 0, left); }
  }
  // the rule: one player at a time. Anything else that is somehow running is stopped here, and written down.
  const one = mode === "main" ? main : mode === "branch" ? active?.el ?? null : null;
  for (const el of [main, ...[...clips.values()].map((c) => c.el)]) {
    if (el === one || el.paused) continue;
    note404(`GUARD: a second player was running in "${mode}" and was stopped`, el.currentTime);
    console.warn("[404] a second player was running and was stopped", mode, el.currentSrc);
    silence(el);
  }
}
requestAnimationFrame(loop);

/** The presenter's line at the bottom of the screen. */
function notes() {
  const s = state;
  let text = "";
  let loud = false;
  if (graphWrong.length) { text = `graph.json:\n${graphWrong.join("\n")}`; loud = true; }
  else if (trouble) { text = trouble; loud = true; }
  else if (second()) { text = "עמוד הקרנה נוסף פתוח. הקול מגיע רק מהראשון: סגרו את הלשונית הזאת."; loud = true; }
  else if (SOLO && s?.phase === "join") text = [...clips.values()].some((c) => !c.ready) ? "הסרט נטען… · Loading…" : "";
  else if (s?.phase === "join" && [...clips.values()].some((c) => !c.ready)) text = "הקליפים החלופיים עוד נטענים…";
  else if (s?.phase === "join") text = navigator.userActivation?.hasBeenActive ? "Enter מתחיל את הסרט" : "לחצו כאן פעם אחת כדי שיהיה קול. Enter מתחיל את הסרט.";
  else if (quiet && (s?.phase === "waiting" || mode === "outro")) { text = "מנוגן בלי קול. לחצו על מקש כלשהו כדי להחזיר אותו."; loud = true; }
  else if (s?.phase === "waiting" && !s.clock.running && !shown && (mode === "main" || mode === "branch")) text = "הפסקה";
  note.textContent = text;
  note.hidden = !text;
  note.classList.toggle("s-note--loud", loud);
}

function unlock() {
  armAudio();
  if (quiet) { quiet = false; const el = heard(); if (el) el.muted = second(); }
  notes();
}
addEventListener("pointerdown", unlock);

const pad = (n: number) => String(n).padStart(2, "0");

function qr(text: string): string {
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  return code.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
}

function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/** Tally marks, one per vote: four strokes and a diagonal, each a little off, like a hand counting. */
function tally(count: number, seed: number, fresh: boolean): string {
  let out = "";
  for (let g = 0; g * 5 < count; g++) {
    const r = random(seed * 131 + g * 17 + 3);
    const inGroup = Math.min(5, count - g * 5);
    const last = g * 5 + inGroup === count;
    let paths = "";
    for (let i = 0; i < inGroup; i++) {
      const j = () => (r() - 0.5) * 4;
      const d = i < 4 ? `M${8 + i * 9 + j()} ${4 + j()} L${7 + i * 9 + j()} ${36 + j()}` : `M${1 + j()} ${30 + j()} L${42 + j()} ${9 + j()}`;
      paths += `<path d="${d}" pathLength="1"${fresh && last && i === inGroup - 1 ? ' class="s-new"' : ""}/>`;
    }
    out += `<svg viewBox="0 0 46 40" aria-hidden="true">${paths}</svg>`;
  }
  return out;
}

const SIGN = `<svg class="s-foot__sign" viewBox="0 0 92 34" aria-hidden="true"><path d="M3 24 C9 6 15 4 16 16 C17 27 22 28 26 15 C28 8 32 9 32 18 C32 26 37 25 41 16 C44 9 49 10 47 19 C46 25 52 25 57 17 C60 12 63 14 62 19 C74 21 80 18 89 11"/></svg>`;
const head = (no: string) => `<header class="s-head"><p class="s-head__title">404<br />אדם<br />לא נמצא</p><span class="s-head__no">${e(no)}</span></header>`;
const foot = `<footer class="s-foot"><span>אין שמות. אין שמירה.</span><span class="s-foot__brand">H E L P H U B ${SIGN}</span></footer>`;
const cell = (label: string, value: string, cls = "") => `<div class="s-cell"><span class="s-label">${e(label)}</span><p class="s-value ${cls}">${value}</p></div>`;
const card = (inner: string, tilt: number) => `<div class="s-fit" id="fit"><section class="s-card" style="rotate: ${tilt}deg"><div class="s-frame">${inner}</div></section></div>`;

function joinCard(s: RoomState): string {
  if (SOLO) return card(`${head("0400")}
    <div class="s-cell s-cell--grow"><span class="s-label">הוראות · Instructions</span>
      <p class="s-value s-value--question">הסרט ייעצר ארבע פעמים.<br />בכל פעם תחליטו מה היא עושה.</p>
      <p class="s-value s-solo__en" dir="ltr">The film stops four times. Each time, you decide what she does. Hebrew, about 8 minutes, with sound.</p></div>
    <div class="s-cell s-solo__go"><button class="s-go" data-start>להתחיל · Start</button></div>${foot}`, -0.5);
  const url = s.joinUrl ?? "";
  return card(`${head("0400")}
    <div class="s-join"><div class="s-join__qr">${qr(url)}</div>
      <div class="s-join__side">
        ${cell("הוראות", "סרקו את הקוד בטלפון. השאירו את המסך דולק.")}
        ${cell("כתובת", e(url.replace(/^https?:\/\//, "")), "s-value--url")}
        ${cell("טלפונים בחדר", String(s.connected), "s-value--huge")}
      </div></div>${foot}`, -0.5);
}

function decisionCard(s: RoomState, n: number, result: Choice | null): string {
  const d = s.decisions[n - 1]!;
  const counts = result === null ? s.tally : marks;
  const option = (i: Choice) => `<div class="s-option"${SOLO && result === null ? ` data-pick="${i}" role="button" tabindex="0"` : ""}><span class="s-label">${i === 0 ? "א" : "ב"}${i === d.def ? " · ברירת מחדל" : ""}</span>
    <p class="s-option__text">${e(d.options[i])}${result === i ? penCircle(n * 10 + i, { draw: true }) : result === null && i === d.def ? penCircle(n * 10 + 5, { pencil: true }) : ""}</p>
    <div class="s-tally">${tally(counts[i], n * 2 + i, counts[i] > marks[i])}</div></div>`;
  const html = card(`${head(`04${pad(n)}`)}
    <div class="s-row">${cell("החלטה מס׳", `${n} / ${s.decisions.length}`)}${cell("נושא", e(d.key))}${cell(result === null ? "נסגר בעוד" : "ההצבעה", result === null ? `<span id="left"></span>` : "נסגרה", "s-value--clock")}</div>
    <div class="s-cell s-cell--grow"><span class="s-label">תיאור</span><p class="s-value s-value--question">${e(d.question)}</p></div>
    <div class="s-options">${option(0)}${option(1)}</div>${foot}`, [0.6, -0.8, 0.5, -0.6][n - 1] ?? 0.5);
  if (result === null) marks = [...s.tally];
  return html;
}

function render() {
  if (!state) return;
  const s = state;
  if (shown && Date.now() >= shown.until) shown = null;
  let html: string;
  soloApp(s);
  if (SOLO && s.phase === "decision" && s.n !== null && s.decisions[s.n - 1]?.app === "helphub") html = ""; // the app has the screen
  else if (s.phase === "decision" && s.n !== null) html = decisionCard(s, s.n, null);
  else if (shown) html = decisionCard(s, shown.n, resultOf(shown.n) ?? 0);
  else if (s.phase === "join") html = joinCard(s);
  else if (mode === "outro") html = outroHtml(s);
  else html = ""; // the film has the screen
  document.body.toggleAttribute("data-card", s.phase === "decision" || Boolean(shown));
  const sig = html.replaceAll(' class="s-new"', "").replaceAll(" k-pen--draw", "");
  if (sig === drawn) return;
  // a new vote only adds a mark: keep the card still instead of letting it slide in again
  const sameCard = drawn.slice(0, 200) === sig.slice(0, 200);
  drawn = sig;
  app.innerHTML = html;
  if (sameCard) app.querySelector<HTMLElement>(".s-card")?.style.setProperty("animation", "none");
  fit();
  drawPens(app);
  tick();
}

// ---- the closing cards, in time with the song
/** seconds into the closing cards: the song's own time while it plays, the clock otherwise; it never runs backwards */
let outroSeen = 0;
const outroTime = () => (outroSeen = Math.max(outroSeen, !song.paused && song.currentTime > 0 ? song.currentTime : (performance.now() - outroStart) / 1000));

function outroHtml(s: RoomState): string {
  if (!cards.length || cardNow < 0) cards = outroCards(s, graph?.outro?.cardSec ?? 8, { card, head, foot, cell, qr, tally, solo: SOLO });
  const t = outroTime();
  let i = cards.findIndex((c) => t < c.until);
  if (i < 0) i = cards.length - 1;
  cardNow = i;
  // the last card is the code: the phones go to the same page at that moment
  if (i === cards.length - 1 && !toldVoices && s.phase === "summary" && !second()) { toldVoices = true; link.send({ t: "cmd", cmd: "voices" }); }
  return cards[i]!.html;
}

// ---- alone: the viewer chooses by clicking the card, and decision 2 opens the HelpHub app in a phone-sized frame
const choose = (n: number, choice: Choice, after = 0) => (link as LocalLink).choose(n, choice, after);
let appFrame: HTMLElement | null = null;
let appOpen: { destroy: () => void } | null = null;
function soloApp(s: RoomState) {
  if (!SOLO) return;
  const want = s.phase === "decision" && s.n !== null && s.decisions[s.n - 1]?.app === "helphub";
  if (want && !appFrame) {
    const n = s.n!;
    const frame = (appFrame = Object.assign(document.createElement("div"), { className: "s-phone" }));
    const host = document.createElement("div");
    frame.append(host);
    document.body.append(frame);
    void import("../helphub/app").then(({ mountHelpHub }) => {
      if (appFrame !== frame) return;
      // after ordering, the app's own confirmation stays up for a moment before the film goes on
      appOpen = mountHelpHub(host, { strip: true, paths: false, onOrder: () => choose(n, 0, 6000), onClose: () => choose(n, 1, 400) });
    });
  } else if (!want && appFrame) {
    appOpen?.destroy();
    appOpen = null;
    appFrame.remove();
    appFrame = null;
  }
}
if (SOLO && PUBLIC) {
  // the way to the site's other parts: out of sight while the film plays, back when the pointer moves
  mountPartsMenu("film");
  let asleep = 0;
  addEventListener("pointermove", () => { document.body.classList.add("p-awake"); clearTimeout(asleep); asleep = window.setTimeout(() => document.body.classList.remove("p-awake"), 2500); });
}
if (SOLO) {
  const act = (target: EventTarget | null) => {
    const el = target instanceof Element ? target : null;
    if (!el || !state) return;
    if (el.closest("[data-start]") && state.phase === "join") { unlock(); link.send({ t: "cmd", cmd: "start" }); }
    const pick = el.closest<HTMLElement>("[data-pick]");
    if (pick && state.phase === "decision" && state.n !== null) choose(state.n, Number(pick.dataset.pick) as Choice);
  };
  app.addEventListener("click", (event) => act(event.target));
  app.addEventListener("keydown", (event) => { if (event.key === "Enter" && (event.target as Element).matches?.("[data-pick]")) { event.stopPropagation(); act(event.target); } });
}

/**
 * The solo film on an upright phone: the picture sits across the top, and the card takes the rest
 * of the screen below it, redrawn narrow (560 wide instead of 1100) so its words stay readable.
 */
const upright = () => SOLO && innerHeight > innerWidth * 1.1;
function fit() {
  const up = upright();
  document.documentElement.toggleAttribute("data-upright", up);
  const el = document.getElementById("fit");
  if (!el) return;
  if (up) {
    const room = innerHeight - (innerWidth * 9) / 16, wide = 560;
    el.style.width = `${wide}px`;
    el.style.height = `${(wide * room) / innerWidth}px`;
    el.style.scale = String(innerWidth / wide);
  } else {
    el.style.width = el.style.height = "";
    el.style.scale = String(Math.min(innerWidth / 1240, innerHeight / 860));
  }
}
fit();
addEventListener("resize", fit);

function tick() {
  const left = document.getElementById("left");
  if (left && state?.deadline) left.textContent = `00:${pad(Math.max(0, Math.ceil((state.deadline - link.now()) / 1000)))}`;
  // no network: the vote still closes on time, with the default
  if (state?.phase === "decision" && state.deadline && !link.online() && link.now() > state.deadline) decideAlone(null);
  if (city && mode !== "outro") leaveCity(); // the presenter reset the room or went back into the film
  if (mode === "outro") {
    render();
    // the song fades where the graph says (a phrase ending), not when the cards happen to finish
    const o = graph?.outro;
    const t = outroTime();
    if (o?.fadeAtSec !== undefined && !song.paused && t >= o.fadeAtSec) {
      song.volume = Math.max(0, 1 - (t - o.fadeAtSec) / Math.max(0.1, o.fadeSec ?? 2));
      if (song.volume === 0) song.pause();
    }
  }
}
setInterval(tick, 200);

/** With no connection the page closes the vote itself, so the screening can go on. */
function decideAlone(forced: Choice | null) {
  if (!state || state.phase !== "decision" || state.n === null) return;
  const n = state.n;
  const [a, b] = state.tally;
  const choice: Choice = forced ?? (b > a ? 1 : a > b ? 0 : state.decisions[n - 1]?.def ?? 0);
  const results = [...state.results];
  results[n - 1] = choice;
  local[n - 1] = choice;
  state = { ...state, phase: "waiting", n: null, deadline: null, results, clock: { ...state.clock, running: true } };
  hold(n);
  render();
}

// ---- The plate of animals (web/src/sea): the last piece: engraved fish, birds and ants that someone from the room moves through with the mouse.
// It opens over the code card, once the song has faded: with a click, or the C key. Shift+Escape returns to the code
let city: { host: HTMLElement; close: Promise<() => void> } | null = null;
const cityReady = () => mode === "outro" && cards.length > 0 && cardNow === cards.length - 1 && (song.paused || song.volume === 0 || !song.getAttribute("src"));
function enterCity() {
  if (SOLO || city || !cityReady()) return; // not on the public solo page: there the last card leads on to the testimonies
  const host = document.body.appendChild(document.createElement("div"));
  city = { host, close: import("../sea/main").then((m) => m.openSea(host)) };
}
function leaveCity() {
  if (!city) return;
  const { host, close } = city;
  city = null;
  void close.then((done) => { done(); host.remove(); });
}
addEventListener("click", () => { if (!city) enterCity(); });

addEventListener("keydown", (event) => {
  unlock();
  if (city && event.key === "Escape" && event.shiftKey) { leaveCity(); return; }
  if (city) return;
  if (event.key.toLowerCase() === "c" && cityReady()) { event.preventDefault(); enterCity(); return; }
  if (!state) return;
  if (state.phase === "join" && event.key === "Enter") {
    event.preventDefault();
    if (link.online()) link.send({ t: "cmd", cmd: "start" });
    else { state = { ...state, phase: "waiting", clock: { ...state.clock, running: true } }; render(); sync(); }
    return;
  }
  // Space pauses and resumes the film
  if (state.phase === "waiting" && event.key === " " && (mode === "main" || mode === "branch") && !shown) {
    event.preventDefault();
    const running = !state.clock.running;
    if (link.online()) link.send({ t: "cmd", cmd: running ? "resume" : "pause" });
    else { state = { ...state, clock: { ...state.clock, running } }; sync(); }
    return;
  }
  if (state.phase !== "decision") return;
  const choice: Choice | null = event.key === "1" ? 0 : event.key === "2" ? 1 : null;
  if (choice === null && event.key.toLowerCase() !== "s") return;
  event.preventDefault();
  if (!link.online()) decideAlone(choice);
  else if (choice === null) link.send({ t: "cmd", cmd: "close" });
  else link.send({ t: "cmd", cmd: "decide", choice });
});

void loadOutroData();
void loadGraph();
