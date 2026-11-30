import type { AudioEngine } from "../audio/engine";
import type { Derived } from "../data/derive";
import type { Dictionary } from "../i18n/types";
import { clamp } from "./math";
import type { Palette } from "./palette";
import type { Env, Scene } from "./scene";
import type { Stage } from "./stage";

interface TimelineEvents {
  /** Fired when the active scene (or the list of enabled scenes) changes. */
  onScene(scene: Scene, index: number, scenes: Scene[]): void;
  /** true while the explanation is up and the scene waits for the viewer; false once it plays. */
  onWaiting(waiting: boolean): void;
  onProgress(index: number, p: number): void;
  onPaused(paused: boolean): void;
  /** The last scene is over. Return true to take over (closing screens) instead of looping straight away. */
  onEnd(): boolean;
  readout(text: string): void;
}

/**
 * Plays the scenes one after another in a loop and owns the render loop.
 * Every scene has two phases: first the explanation alone on a dark stage, for as long as the
 * viewer wants; when they ask for it, the show, with the explanation still beside it.
 */
export class Timeline {
  /** Wait for the viewer before each scene. false when the explanation panel is hidden. */
  waitForViewer = true;
  /** Kiosk mode: start the scene by itself after this many seconds of waiting. null = wait forever. */
  autoStartSeconds: number | null = null;
  dict: Dictionary;
  private data: Derived | null = null;
  private index = 0;
  private waiting = false;
  private waited = 0;
  private redraw = false;
  private time = 0;
  private last = 0;
  private running = false;
  private paused = false;

  constructor(private all: Scene[], private stage: Stage, private audio: AudioEngine, private palette: Palette, dict: Dictionary, private events: TimelineEvents) {
    this.dict = dict;
    stage.onResize(() => { if (this.running && this.current && this.env) { this.current.enter(this.env); this.redraw = true; } });
    requestAnimationFrame((now) => this.frame(now));
  }

  get scenes(): Scene[] { const d = this.data; return d ? this.all.filter((s) => !s.enabled || s.enabled(d)) : []; }
  get current(): Scene | undefined { return this.scenes[this.index]; }
  get env(): Env | null {
    return this.data && { ctx: this.stage.ctx, width: this.stage.width, height: this.stage.height, data: this.data, audio: this.audio, palette: this.palette, dict: this.dict, readout: this.events.readout };
  }

  /** New data from the API: keep playing, the current scene just picks it up. */
  setData(data: Derived) {
    const id = this.current?.id;
    this.data = data;
    const at = this.scenes.findIndex((s) => s.id === id);
    this.index = at >= 0 ? at : 0;
    if (this.running && this.current && this.env) { this.current.enter(this.env); this.events.onScene(this.current, this.index, this.scenes); }
  }

  start() { this.running = true; this.go(0); }
  next() {
    if (this.running && this.index === this.scenes.length - 1 && this.events.onEnd()) return this.stop();
    this.go(this.index + 1);
  }
  /** Leave the current scene and go dark (the closing screens take over). */
  stop() {
    if (this.running && this.env) this.current?.leave?.(this.env);
    this.running = false;
    this.audio.hush();
    this.stage.clear(this.palette.css("void"));
    this.events.readout("");
  }
  prev() { this.go(this.index - 1); }
  get isWaiting() { return this.waiting; }
  get isPaused() { return this.paused; }

  /** Freeze the picture and cut the sound; the viewer decides when to go on. */
  setPaused(paused: boolean) {
    if (this.waiting) paused = false;
    this.paused = paused;
    if (paused) this.audio.hush();
    this.events.onPaused(paused);
  }

  /** Jump to a point (0..1) inside a scene: back to re-watch a moment, or forward. */
  seek(index: number, fraction: number) {
    if (index !== this.index) this.go(index);
    if (this.waiting) return;
    const scene = this.current;
    if (!scene) return;
    this.time = clamp(fraction, 0, 0.999) * scene.duration;
    this.audio.hush();
    this.redraw = true;
  }

  /** Pointer over the artwork. Returns true when the scene has something pressable there. */
  pointer(type: "move" | "down" | "leave", x: number, y: number): boolean {
    const scene = this.current, env = this.env;
    if (!this.running || this.waiting || !scene?.pointer || !env) return false;
    const hit = scene.pointer(env, type, x, y);
    this.redraw = true;
    return hit;
  }

  /** Step back or forward inside the current scene. */
  nudge(seconds: number) {
    const scene = this.current;
    if (scene && !this.waiting) this.seek(this.index, (this.time + seconds) / scene.duration);
  }
  /** The viewer is ready: start the show. */
  play() {
    const scene = this.current, env = this.env;
    if (!this.waiting || !scene || !env) return;
    this.waiting = false;
    this.audio.hush();
    this.audio.impact(0.9); // the show opens with a hit
    scene.enter(env);
    this.events.onWaiting(false);
  }

  go(i: number) {
    const n = this.scenes.length;
    if (!n || !this.env) return;
    if (this.running) this.current?.leave?.(this.env);
    this.running = true;
    this.index = ((i % n) + n) % n;
    this.time = 0;
    this.waiting = this.waitForViewer;
    this.waited = 0;
    if (this.paused) this.setPaused(false);
    this.audio.hush();
    this.audio.setBed("static"); // every scene sits on the static
    this.stage.clear(this.palette.css("void"));
    this.events.readout("");
    this.current!.enter(this.env);
    this.events.onScene(this.current!, this.index, this.scenes);
    this.events.onWaiting(this.waiting);
    if (!this.waiting) this.audio.impact(0.9);
  }

  private frame(now: number) {
    const dt = Math.min(0.1, (now - (this.last || now)) / 1000);
    this.last = now;
    const scene = this.current, env = this.env;
    if (this.running && scene && env) {
      if (this.waiting) {
        // dark stage, a low hum, the explanation is the only thing lit — no clock on the viewer
        this.waited += dt;
        this.audio.sub(0.14, 38);
        this.audio.heart(50);
        this.events.onProgress(this.index, 0);
        if (this.autoStartSeconds != null && this.waited >= this.autoStartSeconds) this.play();
      } else if (!this.paused || this.redraw) {
        const step = this.paused ? 0 : dt;
        this.redraw = false;
        this.time += step;
        const p = clamp(this.time / scene.duration, 0, 1);
        env.ctx.direction = "ltr"; // canvas text is positioned by hand, never by page direction
        env.ctx.textAlign = "left";
        scene.draw(env, { p, t: this.time, dt: step });
        if (this.paused) this.audio.hush();
        this.events.onProgress(this.index, p);
        // a scene the viewer drives stays until they move on; kiosk mode still has to keep going
        if (this.time >= scene.duration && !(scene.interactive && this.autoStartSeconds == null)) this.next();
      }
    }
    requestAnimationFrame((t) => this.frame(t));
  }
}
