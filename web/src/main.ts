import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";

import { AudioEngine } from "./audio/engine";
import { Narrator } from "./audio/speech";
import { fetchSnapshot } from "./data/api";
import { derive, type Derived } from "./data/derive";
import { readPalette } from "./engine/palette";
import { Stage } from "./engine/stage";
import { Timeline } from "./engine/timeline";
import { dictionary, initialLang } from "./i18n";
import type { Survivor } from "./data/types";
import type { Lang } from "./i18n/types";
import { createScenes } from "./scenes";
import { Act } from "./ui/act";
import { byId } from "./ui/dom";
import { mountPartsMenu, PUBLIC } from "./ui/parts";
import { Hud } from "./ui/hud";
import { ExplainPanel } from "./ui/panel";
import { Prologue } from "./ui/prologue";
import { Ticks } from "./ui/ticks";
import { VoiceCard } from "./ui/voiceCard";

const REFRESH_MS = 5 * 60 * 1000; // re-read the live API
const KIOSK_READING_SECONDS = 20; // ?auto=1 only: with nobody to click, a scene starts by itself after this long
const KIOSK_START_MS = 6000;      // ?auto=1: start without waiting for a click (silent until someone presses Sound)

const params = new URLSearchParams(location.search);
const palette = readPalette();
const stage = new Stage(byId<HTMLCanvasElement>("stage"));
const audio = new AudioEngine();
const hud = new Hud();
let dict = dictionary(initialLang());
let data: Derived | null = null;
// The piece opens as picture and sound only, with one line saying what each scene is. The full
// explanation is one button away ("What am I seeing?"); with it open, each scene waits to be read.
// The unattended exhibition mode (?auto=1) keeps the explanation open, as before.
let explanationShown = params.get("auto") === "1";
let voice: Survivor | null = null; // the figure pressed in the Voices scene

const narrator = new Narrator();
const speak = () => { if (voice?.quote_en && audio.enabled) narrator.speak(voice.quote_en); };
const voiceCard = new VoiceCard(speak);

const panel = new ExplainPanel(palette, () => timeline.play());
const prologue = new Prologue(audio);
const heard = new Set<string>();   // the voices this viewer listened to
let enteredAt = 0;                 // when this viewer walked in
const perSecond = () => (data ? data.profitPerYear / (365.25 * 86400) : 0);
const prologueLabels = () => ({ next: dict.ui.prologueNext, begin: dict.ui.prologueBegin, skip: dict.ui.prologueSkip });
const act = new Act(audio);
act.setContent(dict);
if (params.get("auto") === "1") { prologue.autoSeconds = 9; act.autoSeconds = 30; }
const ticks = new Ticks((i, fraction) => timeline.seek(i, fraction));
const timeline = new Timeline(createScenes({ voice: (v) => { voice = v; if (v) heard.add(v.id); narrator.stop(); renderVoice(); speak(); } }), stage, audio, palette, dict, {
  onScene: () => renderScene(),
  onWaiting: (waiting) => { panel.setWaiting(waiting); byId("prompt").hidden = !waiting; renderVoice(); },
  onProgress: (index, p) => ticks.update(index, p),
  onPaused: () => { renderPause(); if (timeline.isPaused) narrator.stop(); },
  onEnd: () => { closing(); return true; },
  readout: hud.readout,
});
timeline.waitForViewer = explanationShown;
if (params.get("auto") === "1") timeline.autoStartSeconds = KIOSK_READING_SECONDS;

// ---- rendering of everything that depends on language / scene
function renderVoice() {
  const onStage = timeline.current?.id === "voices" && !timeline.isWaiting;
  if (onStage) voiceCard.render(voice, dict); else voiceCard.hide();
}
function renderScene() {
  const scene = timeline.current, env = timeline.env;
  if (!scene || !env) return;
  const number = String(timeline.scenes.indexOf(scene) + 1).padStart(2, "0");
  const name = dict.sceneName[scene.id];
  hud.setScene(`${number} · ${name}`, explanationShown ? "" : scene.explain(env).title);
  ticks.build(timeline.scenes, dict.sceneName);
  renderVoice();
  panel.render(`${number} · ${name}`, scene.explain(env), { source: dict.ui.source, start: dict.ui.start, more: dict.ui.more }, timeline.isWaiting);
}
function renderPause() {
  byId("pause").textContent = timeline.isPaused ? dict.ui.resume : dict.ui.pause;
  byId("pause").setAttribute("aria-pressed", String(timeline.isPaused));
}
function renderChrome() {
  renderPause();
  document.querySelectorAll<HTMLElement>("[data-t]").forEach((el) => (el.textContent = dict.ui[el.dataset.t as keyof typeof dict.ui]));
  document.querySelectorAll<HTMLElement>("[data-lang]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.lang === dict.lang)));
  byId("explain").setAttribute("aria-pressed", String(explanationShown));
  byId("sound").setAttribute("aria-pressed", String(audio.enabled));
  byId("app").classList.toggle("l-app--solo", !explanationShown);
  if (data) {
    hud.setStatus(data, dict);
  }
  renderScene();
}

// ---- the visit: opening facts -> scenes -> an account of what the viewer did -> again
function opening() {
  if (!data) return timeline.start();
  enteredAt = performance.now();
  heard.clear();
  byId("meter").hidden = false;
  prologue.setContent(dict.prologue(data), prologueLabels());
  prologue.start(() => timeline.start());
}
function closing() {
  if (!data) return void timeline.go(0);
  const seconds = (performance.now() - enteredAt) / 1000;
  voiceCard.hide();
  prologue.setContent(dict.epilogue(data, { seconds, dollars: perSecond() * seconds, heard: heard.size, voices: data.survivors.length }), { ...prologueLabels(), begin: dict.act.enter });
  // after the account: something to do with it; then back to the entrance for the next viewer
  prologue.start(() => { act.setContent(dict); act.start(() => { audio.setBed("none"); byId("meter").hidden = true; byId("title").classList.remove("c-title--hidden"); }); });
}
setInterval(() => {
  byId("meter-clock").textContent = new Date().toLocaleTimeString("en-GB"); // the real time, now: this is the present
  if (enteredAt) byId("meter-value").textContent = "$" + Math.floor((perSecond() * (performance.now() - enteredAt)) / 1000).toLocaleString("en-US");
}, 100);

// ---- leaving the Voices scene with people still unheard is a decision the viewer has to make
function advance() {
  const left = data ? data.survivors.length - heard.size : 0;
  if (timeline.current?.id !== "voices" || timeline.isWaiting || left <= 0 || params.get("auto") === "1") return timeline.next();
  byId("gate-title").textContent = dict.gate.title(left);
  byId("gate-text").textContent = dict.gate.text;
  byId("gate-stay").textContent = dict.gate.stay;
  byId("gate-leave").textContent = dict.gate.leave;
  byId("gate").hidden = false;
  narrator.stop();
  audio.impact(1);
}
byId("gate-stay").addEventListener("click", () => (byId("gate").hidden = true));
byId("gate-leave").addEventListener("click", () => { byId("gate").hidden = true; timeline.next(); });

// ---- actions
function setExplanation(shown: boolean) {
  explanationShown = shown;
  timeline.waitForViewer = shown; // nothing to read, nothing to wait for
  if (!shown) timeline.play();
  renderChrome();
}
function begin(withSound: boolean) {
  if (byId("title").classList.contains("c-title--hidden")) return false;
  byId("title").classList.add("c-title--hidden");
  if (withSound) audio.start();
  renderChrome();
  if (params.get("intro") === "0") { enteredAt = performance.now(); timeline.start(); } else opening(); // the facts first, then the data
  return true;
}
async function refresh() {
  data = derive(await fetchSnapshot());
  timeline.setData(data);
  hud.setStatus(data, dict);
}

// ---- controls
byId("enter").addEventListener("click", () => begin(true));
byId("prompt").addEventListener("click", () => timeline.play());
const canvas = byId<HTMLCanvasElement>("stage");
for (const [event, type] of [["pointermove", "move"], ["pointerdown", "down"], ["pointerleave", "leave"]] as const)
  canvas.addEventListener(event, (e) => {
    const box = canvas.getBoundingClientRect();
    canvas.style.cursor = timeline.pointer(type, e.clientX - box.left, e.clientY - box.top) ? "pointer" : "";
  });
byId("explain").addEventListener("click", () => setExplanation(!explanationShown));
byId("sound").addEventListener("click", () => { if (audio.enabled) { audio.setEnabled(false); narrator.stop(); } else audio.start(); renderChrome(); });
byId("pause").addEventListener("click", () => timeline.setPaused(!timeline.isPaused));
byId("back").addEventListener("click", () => timeline.nudge(-10));
byId("prev").addEventListener("click", () => timeline.prev());
byId("next").addEventListener("click", advance);
document.querySelectorAll<HTMLElement>("[data-lang]").forEach((el) =>
  el.addEventListener("click", () => { dict = dictionary(el.dataset.lang as Lang); timeline.dict = dict; act.setContent(dict); renderChrome(); }),
);
addEventListener("keydown", (e) => {
  if (!byId("gate").hidden || act.active) return; // the choice has to be made with the buttons; a name has to be typed
  if (prologue.active) {
    if (e.key === "Enter" || e.key === " " || e.key === (dict.dir === "rtl" ? "ArrowLeft" : "ArrowRight")) { e.preventDefault(); prologue.next(); }
    else if (e.key === (dict.dir === "rtl" ? "ArrowRight" : "ArrowLeft")) prologue.back();
    return;
  }
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!begin(true)) { if (timeline.isWaiting) timeline.play(); else timeline.setPaused(!timeline.isPaused); } }
  else if (e.key === "ArrowDown") timeline.nudge(-10);
  else if (e.key === "ArrowUp") timeline.nudge(10);
  else if (e.key === "ArrowRight") dict.dir === "rtl" ? timeline.prev() : advance();
  else if (e.key === "ArrowLeft") dict.dir === "rtl" ? advance() : timeline.prev();
  else if (e.key === "i") setExplanation(!explanationShown);
  else if (e.key === "s") byId("sound").click();
});

if (params.has("debug")) Object.assign(window, { audio, act, timeline, closing, prologue }); // lets the mix be measured from the console

// ---- go
// the canvas can only draw with fonts that have finished loading
await Promise.allSettled(["400 12px \"Index Mono\"", "300 24px Atlas", "500 16px Atlas", "400 12px Cousine", "300 24px Heebo", "500 16px Heebo"].map((f) => document.fonts.load(f, "אA1")));
renderChrome();
await refresh();
setInterval(refresh, REFRESH_MS);
if (params.get("auto") === "1") setTimeout(() => begin(false), KIOSK_START_MS);

// on the public site this page is one of three parts: the small "404" tab on the edge leads to the others
if (PUBLIC) mountPartsMenu("art", document.body, "p-menu--edge");
