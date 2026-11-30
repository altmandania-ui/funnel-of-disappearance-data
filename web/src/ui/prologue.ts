import type { AudioEngine } from "../audio/engine";
import type { PrologueSlide } from "../i18n/types";
import { byId, escapeHtml as e } from "./dom";

const RESOLVE_MS = 1100; // how long a figure churns before it settles
const AFTER_MS = 2300;   // when the second line lands
const FIELD_MS = 9000;   // how long a field of marks takes to flood the screen

/**
 * A sequence of statements, one per screen: the facts before the data (opening) and the
 * account of the viewer's own visit (closing). Each figure churns through random digits and
 * then locks with a hit; a second line lands a moment later. The screen reddens as it goes on.
 * The viewer moves at their own pace (click, Space or the arrows).
 */
export class Prologue {
  private root = byId("prologue");
  private canvas = byId<HTMLCanvasElement>("prologue-field");
  private fieldFrame = 0;
  private slides: PrologueSlide[] = [];
  private labels = { next: "", begin: "", skip: "" };
  private index = 0;
  private timers: number[] = [];
  private ticker = 0;
  private frame = 0;
  private onDone: () => void = () => {};
  active = false;

  /** Kiosk mode: move on by itself after this many seconds. null = wait for the viewer. */
  autoSeconds: number | null = null;

  constructor(private audio: AudioEngine) {
    this.root.addEventListener("click", (ev) => {
      const target = ev.target as HTMLElement;
      if (target.closest(".c-prologue__back")) this.go(this.index - 1);
      else this.next();
    });
  }

  /** Replace the text (language change, fresh data) without losing the viewer's place. */
  setContent(slides: PrologueSlide[], labels: { next: string; begin: string; skip: string }) {
    this.slides = slides;
    this.labels = labels;
    if (this.active) this.render(false);
  }

  start(onDone: () => void) {
    this.onDone = onDone;
    if (!this.slides.length) return this.finish();
    this.active = true;
    this.root.hidden = false;
    this.audio.setBed("opening"); // the drone belongs to the statements
    this.go(0);
  }

  next() { if (this.index >= this.slides.length - 1) this.finish(); else this.go(this.index + 1); }
  back() { this.go(this.index - 1); }

  private go(i: number) {
    this.index = Math.max(0, Math.min(this.slides.length - 1, i));
    const depth = this.slides.length > 1 ? this.index / (this.slides.length - 1) : 0;
    this.audio.sub(0.3 + 0.5 * depth, 38 - 6 * depth); // lower and heavier with every statement
    this.audio.tone(0.05 + 0.12 * depth, 200);
    this.render(true);
    // children playing: close and clear when the slide opens, swallowed while the viewer reads; then only
    // a trace behind a wall; then nothing
    const kids = this.slides[this.index]?.children;
    if (kids === "near") { this.audio.children(1, 1, 0.3); this.timers.push(window.setTimeout(() => this.audio.children(0.55, 0.12, FIELD_MS / 1000), 3500)); }
    else if (kids === "far") this.audio.children(0.4, 0.08, 1.5);
    else this.audio.children(0, 0, 0.15);
  }

  private finish() {
    this.clear();
    this.active = false;
    this.root.hidden = true;
    this.canvas.hidden = true;
    this.audio.children(0, 0, 0.15);
    this.audio.hush();
    this.onDone();
  }

  private clear() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    clearInterval(this.ticker);
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.fieldFrame);
  }

  /**
   * Fill the screen behind the text with `count` marks, row after row, while the rumble rises.
   * Each mark stands for a fixed number of people (the slide says how many), so the viewer
   * watches the size of the number arrive instead of reading it.
   */
  private flood(count: number) {
    const cv = this.canvas, ctx = cv.getContext("2d")!;
    cv.hidden = count <= 0;
    if (count <= 0) return;
    const w = (cv.width = innerWidth), h = (cv.height = innerHeight);
    const cell = Math.max(2, Math.floor(Math.sqrt((w * h * 0.94) / count)));
    const cols = Math.floor(w / cell), total = Math.min(count, cols * Math.floor(h / cell));
    const mark = Math.max(1, cell - 1), started = performance.now();
    let drawn = 0;
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / FIELD_MS), target = Math.floor(total * p);
      for (; drawn < target; drawn++) ctx.fillRect((drawn % cols) * cell, Math.floor(drawn / cols) * cell, mark, mark);
      this.audio.noise(0.25 + 0.9 * p, 300 + 1500 * p);
      this.audio.sub(0.4 + 0.6 * p, 36);
      if (p < 1) this.fieldFrame = requestAnimationFrame(tick);
      else { this.audio.noise(0.2, 300); this.audio.impact(1); }
    };
    this.fieldFrame = requestAnimationFrame(tick);
  }

  private render(animate: boolean) {
    this.clear();
    const s = this.slides[this.index]!, last = this.index === this.slides.length - 1;
    const depth = this.slides.length > 1 ? this.index / (this.slides.length - 1) : 0;
    this.root.style.setProperty("--depth", depth.toFixed(3));
    this.root.innerHTML = `
      <div class="c-prologue__slide${animate ? " c-prologue__slide--in" : ""}${s.field ? " c-prologue__slide--over-field" : ""}">
        ${s.lead ? `<p class="c-prologue__lead">${e(s.lead)}</p>` : ""}
        ${s.figure ? `<p class="c-prologue__figure" dir="ltr">${e(s.figure)}</p>` : ""}
        <p class="c-prologue__text">${e(s.text)}</p>
        ${s.after ? `<p class="c-prologue__after${animate ? " c-prologue__after--pending" : ""}">${e(s.after)}</p>` : ""}
        ${s.source ? `<p class="c-prologue__source"><bdi>${e(s.source)}</bdi></p>` : ""}
      </div>
      <div class="c-prologue__nav">
        <button class="c-button c-prologue__back" dir="auto" ${this.index === 0 ? "hidden" : ""}>‹</button>
        <span class="c-prologue__count">${this.index + 1} / ${this.slides.length}</span>
        <button class="c-button c-button--primary c-button--large c-prologue__next" dir="auto">${e(last ? this.labels.begin : this.labels.next)}</button>
      </div>`;
    if (!animate) return;
    this.flood(s.field ?? 0);

    // the figure churns, then locks, digit by digit from the left
    const figure = this.root.querySelector<HTMLElement>(".c-prologue__figure");
    if (figure && s.figure) {
      const final = s.figure, started = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - started) / RESOLVE_MS), locked = Math.floor(p * final.length);
        figure.textContent = [...final].map((ch, i) => (i < locked || !/\d/.test(ch) ? ch : String((Math.random() * 10) | 0))).join("");
        this.audio.noise(0.5 * (1 - p), 1200);
        if (p < 1) this.frame = requestAnimationFrame(tick);
        else {
          this.audio.noise(0);
          this.audio.impact(0.75 + 0.25 * depth);
          if (s.tick) {
            // count them, one a second, with a dull tick each: the viewer feels how long a number is
            let count = Number(final.replace(/\D/g, "")) || 1;
            this.ticker = window.setInterval(() => { figure.textContent = (++count).toLocaleString("en-US"); this.audio.click(0.6); }, 1000);
          }
        }
      };
      this.frame = requestAnimationFrame(tick);
    } else this.audio.impact(0.75 + 0.25 * depth);

    // the second line lands on its own, with its own hit
    const after = this.root.querySelector<HTMLElement>(".c-prologue__after");
    if (after) this.timers.push(window.setTimeout(() => { after.classList.remove("c-prologue__after--pending"); this.audio.impact(0.6); }, AFTER_MS));
    if (this.autoSeconds != null) this.timers.push(window.setTimeout(() => this.next(), this.autoSeconds * 1000));
  }
}
