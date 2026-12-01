import type { AudioEngine } from "../audio/engine";
import type { Derived } from "../data/derive";
import type { Dictionary, Explanation } from "../i18n/types";
import type { Palette } from "./palette";

export type SceneId = "static" | "matrix" | "signal" | "zoom" | "justice" | "press" | "profit" | "voices" | "origin" | "sum";

/** What a scene is handed every frame. */
export interface Env {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  data: Derived;
  audio: AudioEngine;
  palette: Palette;
  /** Text for the current language (labels drawn on the canvas, readouts, explanations). */
  dict: Dictionary;
  /** Writes the small instrument readout in the corner of the screen. */
  readout(text: string): void;
}

export interface Frame {
  /** Progress through the scene, 0..1. */
  p: number;
  /** Seconds since the scene started. */
  t: number;
  /** Seconds since the previous frame (0 while the explanation panel holds the scene). */
  dt: number;
}

export interface Scene {
  id: SceneId;
  /** Seconds. */
  duration: number;
  /** Scenes without data (e.g. no approved survivor stories) are skipped. */
  enabled?(data: Derived): boolean;
  /** The viewer drives this scene by pressing things; it does not end by itself (except in kiosk mode). */
  interactive?: boolean;
  /** Pointer over the artwork, in canvas pixels. Returns true when something pressable is under it. */
  pointer?(env: Env, type: "move" | "down" | "leave", x: number, y: number): boolean;
  /** Called when the timeline moves away from the scene. */
  leave?(env: Env): void;
  /** Called when the scene starts, and again after a resize or data refresh. */
  enter(env: Env): void;
  draw(env: Env, frame: Frame): void;
  /** The plain-language explanation behind the "What am I seeing?" button. */
  explain(env: Env): Explanation;
}
