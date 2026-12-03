import type { Derived, PurposeId } from "../data/derive";
import type { UsStage } from "../data/types";
import type { SceneId } from "../engine/scene";
import type { ColorName } from "../engine/palette";
import type { SumItemId } from "../scenes/sum";

export type Lang = "he" | "en";

/** One screen of the opening sequence. */
export interface PrologueSlide {
  lead?: string;
  figure?: string;
  text: string;
  /** a second line that lands a moment later */
  after?: string;
  source?: string;
  /** the figure keeps counting up, one per second, for as long as the viewer stays on the slide */
  tick?: boolean;
  /**
   * children playing under this slide: "near" is clear and in front until the flood ends and cuts it off,
   * "far" is what is left of it, behind a wall. Absent = silence where they were.
   */
  children?: "near" | "far";
  /** floods the screen behind the text with this many flowers made of 0 and 1 (the slide says how many children each one is) */
  field?: number;
  /** how many flowers would fill the whole screen; a smaller `field` then fills only its share of it */
  fieldOf?: number;
}

/** What this viewer did during their visit, for the closing account. */
export interface Visit { seconds: number; dollars: number; heard: number; voices: number }

/** The content of the "What am I seeing?" panel for one scene. */
export interface Explanation {
  title: string;
  body: string[];
  legend: { color: ColorName; label: string }[];
  figures: { value: string; label: string }[];
  caveat: string;
  source: string;
}

export interface Dictionary {
  lang: Lang;
  /** The name of the accent colour (styles/tokens.css --color-alert), as used inside the explanations. */
  accent: string;
  dir: "rtl" | "ltr";
  ui: {
    title: string;
    subtitle: string;
    enter: string;
    warning: string;
    explain: string;
    /** opens the folded part of the explanation: every figure, and the caveat */
    more: string;
    start: string;
    prompt: string;
    pause: string;
    resume: string;
    back: string;
    prologueNext: string;
    prologueBegin: string;
    prologueSkip: string;
    meter: string;
    now: string;
    again: string;
    sound: string;
    source: string;
  };
  /** The opening facts, in order. Slides whose data is missing are left out. */
  prologue(d: Derived): PrologueSlide[];
  /** The closing account, after the last scene. */
  epilogue(d: Derived, v: Visit): PrologueSlide[];
  /** Asked when the viewer tries to leave the Voices scene with people still unheard. */
  gate: { title(left: number): string; text: string; stay: string; leave: string };
  /** The last screen: a promise to sign, and real places to go from here (data/actions.ts). */
  act: { enter: string; title: string; promises: string[]; name: string; sign: string; signed(name: string): string; note: string; count(n: number): string; actionsTitle: string; done: string };
  /** The card under the figures in the Voices scene. */
  voice: { hint: string; typeSex: string; typeLabor: string; typeSlavery: string; machine: string; replay: string };
  /** Scene names, shown in the corner of the artwork and above each explanation. */
  sceneName: Record<SceneId, string>;
  /** The key drawn inside the last image: the field, and each thing lit inside it. */
  sum: { field(estimated: number): string; item(id: SumItemId, count: number, lessThanOne: boolean): string };
  /** Names of the US funnel stages, drawn on the canvas. */
  usStage: Record<string, string>;
  /** The small readouts in the corner of the artwork. */
  hud: {
    status(x: { stale: boolean; time: string }): string;
    static(x: { pixelUnit: number; field: number; left: number | null }): string;
    matrix(x: { rows: number; cols: number; year: number; silent: number | null }): string;
    signal(purposes: Record<PurposeId, number>): string;
    zoom(x: { zoom: number; stages: UsStage[] }): string;
    justice(x: { count: number; total: number; date: string; stage: string | null }): string;
    press(x: { articles: number; headline: number; caption: string }): string;
    profit(x: { dollarsPerPixel: number; dollars: number; share: number }): string;
    origin(x: { unit: number; moving: number; home: number }): string;
    sum(x: { unit: number; cells: number }): string;
  };
  scenes: {
    static(d: Derived, x: { pixelUnit: number }): Explanation;
    matrix(d: Derived): Explanation;
    signal(d: Derived): Explanation;
    zoom(d: Derived): Explanation;
    justice(d: Derived): Explanation;
    press(d: Derived): Explanation;
    profit(d: Derived, x: { dollarsPerPixel: number; perSecond: number; secondsToFill: number }): Explanation;
    voices(d: Derived): Explanation;
    origin(d: Derived, x: { unit: number }): Explanation;
    sum(d: Derived): Explanation;
  };
}
