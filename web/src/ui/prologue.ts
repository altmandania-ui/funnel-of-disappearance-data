import type { AudioEngine } from "../audio/engine";
import type { PrologueSlide } from "../i18n/types";
import { byId, escapeHtml as e } from "./dom";

const RESOLVE_MS = 800;  // how long a figure churns before it settles
const AFTER_MS = 1500;   // when the second line lands
const FIELD_MS = 4500;   // how long a field of marks takes to flood the screen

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
    this.go(0);
  }

  next() { if (this.index >= this.slides.length - 1) this.finish(); else this.go(this.index + 1); }
  back() { this.go(this.index - 1); }

  private go(i: number) {
    this.index = Math.max(0, Math.min(this.slides.length - 1, i));
    const depth = this.slides.length > 1 ? this.index / (this.slides.length - 1) : 0;
    const kids = this.slides[this.index]?.children;
    // where children are heard, everything else steps back: they are the loudest thing in the room
    this.audio.setBed("opening", kids === "near" ? 0.05 : kids === "far" ? 0.4 : 1);
    this.audio.sub(kids ? 0.1 : 0.3 + 0.5 * depth, 38 - 6 * depth); // lower and heavier with every statement
    this.audio.tone(kids ? 0 : 0.05 + 0.12 * depth, 200);
    this.render(true);
    // children playing, close and clear, for as long as the screen fills; the hit that ends the flood
    // cuts them off mid-shout. On the next screen they are behind a wall and sinking; then nothing.
    if (kids === "near") {
      this.audio.children(1, 1, 0.3);
      this.timers.push(window.setTimeout(() => this.audio.children(0, 1, 0.03), FIELD_MS));
    } else if (kids === "far") {
      this.audio.children(0.7, 0.36, 0.6);
      this.timers.push(window.setTimeout(() => this.audio.children(0, 0.1, FIELD_MS / 1000), 1500));
    } else this.audio.children(0, 0, 0.15);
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
   * Plant `count` flowers behind the text, row after row. Each flower is drawn from 0s and 1s (petals of 0
   * around a 1, on a stem of 1s), the way people are drawn in the Voices scene, and stands for a fixed number
   * of children (the slide says how many). `of` flowers would fill the screen; fewer fill only their share.
   * When the last one is planted the hit lands and every flower loses its colour.
   */
  private flood(count: number, of: number, quiet: boolean) {
    const cv = this.canvas, ctx = cv.getContext("2d")!;
    cv.hidden = count <= 0;
    if (count <= 0) return;
    const w = (cv.width = innerWidth), h = (cv.height = innerHeight);
    const style = getComputedStyle(document.documentElement);
    const color = (name: string) => style.getPropertyValue(name).trim();
    const area = (w * h * 0.96) / Math.max(count, of);
    const cellW = Math.max(12, Math.floor(Math.sqrt(area * 0.8))), cellH = Math.floor(cellW * 1.25);
    const cols = Math.floor(w / cellW), total = Math.min(count, cols * Math.floor(h / cellH));
    const size = cellW / 3.1, started = performance.now(); // the flowers stand apart: each one is a separate thing
    // a flower, glyph by glyph: [column, row, digit, colour]
    const petal = color("--color-signal"), heart = color("--color-alert"), stem = color("--color-muted");
    const flower: [number, number, string, string][] = [[1, 0, "0", petal], [0, 1, "0", petal], [1, 1, "1", heart], [2, 1, "0", petal], [1, 2, "0", petal], [1, 3, "1", stem], [1, 4, "1", stem]];
    const plant = (i: number, wilted: boolean) => {
      const x = (i % cols) * cellW, y = Math.floor(i / cols) * cellH;
      for (const [cx, cy, digit, fill] of flower) {
        ctx.fillStyle = wilted ? stem : fill;
        ctx.fillText(digit, x + cellW / 2 + (cx - 1) * size * 0.72, y + cellH / 2 + (cy - 2) * size * 0.78);
      }
    };
    ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `${size.toFixed(1)}px ${style.getPropertyValue("--font-mono")}`;
    let drawn = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / FIELD_MS), target = Math.floor(total * p);
      for (; drawn < target; drawn++) plant(drawn, false);
      if (!quiet) { this.audio.noise(0.25 + 0.9 * p, 300 + 1500 * p); this.audio.sub(0.4 + 0.6 * p, 36); }
      if (p < 1) this.fieldFrame = requestAnimationFrame(tick);
      else {
        if (!quiet) this.audio.noise(0.2, 300);
        this.audio.impact(1);
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < total; i++) plant(i, true); // picked: the same field, without its colour
      }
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
    const quiet = !!s.children; // no static and no hits over the children: nothing covers them until the flood ends
    this.flood(s.field ?? 0, s.fieldOf ?? s.field ?? 0, quiet);

    // the figure churns, then locks, digit by digit from the left
    const figure = this.root.querySelector<HTMLElement>(".c-prologue__figure");
    if (figure && s.figure) {
      const final = s.figure, started = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - started) / RESOLVE_MS), locked = Math.floor(p * final.length);
        figure.textContent = [...final].map((ch, i) => (i < locked || !/\d/.test(ch) ? ch : String((Math.random() * 10) | 0))).join("");
        if (!quiet) this.audio.noise(0.5 * (1 - p), 1200);
        if (p < 1) this.frame = requestAnimationFrame(tick);
        else {
          if (!quiet) { this.audio.noise(0); this.audio.impact(0.75 + 0.25 * depth); }
          if (s.tick) {
            // count them, one a second, with a dull tick each: the viewer feels how long a number is
            let count = Number(final.replace(/\D/g, "")) || 1;
            this.ticker = window.setInterval(() => { figure.textContent = (++count).toLocaleString("en-US"); this.audio.click(0.6); }, 1000);
          }
        }
      };
      this.frame = requestAnimationFrame(tick);
    } else if (!quiet) this.audio.impact(0.75 + 0.25 * depth);

    // the second line lands on its own, with its own hit
    const after = this.root.querySelector<HTMLElement>(".c-prologue__after");
    if (after) this.timers.push(window.setTimeout(() => { after.classList.remove("c-prologue__after--pending"); if (!quiet) this.audio.impact(0.6); }, AFTER_MS));
    if (this.autoSeconds != null) this.timers.push(window.setTimeout(() => this.next(), this.autoSeconds * 1000));
  }
}
