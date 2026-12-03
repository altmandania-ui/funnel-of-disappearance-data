// The film's map (web/src/film/graph.json): one main file that plays straight through, the four
// moments it stops to ask, and for each answer whether the main film simply goes on or a short
// alternative clip plays first and then rejoins it. Checked here so a typo in the file is reported
// in words instead of breaking the screening. No imports from Node: the projector page uses this too.

import type { Choice, DecisionDef } from "./protocol.ts";

export interface GraphOption {
  id: string;
  label: string;
  /** "continue": the main film goes on from where it stopped. "branch": the clip plays, then the main film goes on from resumeAtSec. */
  action: "continue" | "branch";
  branch?: string;
  resumeAtSec?: number;
}
export interface GraphDecision {
  n: number;
  key?: string;
  /** the time on the main film where it freezes and the room votes */
  atSec: number;
  timeoutSec: number;
  /** the id of the option that wins a tie or an empty vote */
  default: string;
  helphub?: boolean;
  options: [GraphOption, GraphOption];
}
export interface Graph {
  title?: string;
  main: { src: string; fps?: number; durationSec: number };
  decisions: GraphDecision[];
  outro?: {
    audio: string; durationSec?: number; qrUrl?: string;
    /** seconds each outro card stays up */
    cardSec?: number;
    /** where in the song the fade starts, and how long it takes */
    fadeAtSec?: number; fadeSec?: number;
  };
}

/** media paths are written "film/…" and live in web/public/film/ */
const MEDIA = /^film\/[A-Za-z0-9_][A-Za-z0-9_./-]{0,120}\.(mp4|webm|mov|m4v|m4a|mp3)$/i;
export const mediaOk = (path: unknown): path is string => typeof path === "string" && MEDIA.test(path) && !path.includes("..");
/** the address the server gives a media file */
export const mediaUrl = (path: string) => `/film/media/${path.replace(/^film\//, "")}`;

/** Which option is the default. */
export function defaultOf(d: GraphDecision): Choice | null {
  const i = d.options.findIndex((o) => o.id === d.default);
  return i === 0 || i === 1 ? i : null;
}

/** Everything wrong with the file, in plain words. An empty list means it can be played. */
export function problems(raw: unknown): string[] {
  const out: string[] = [];
  const g = raw as Partial<Graph> | null;
  if (!g || typeof g !== "object" || !Array.isArray(g.decisions)) return ["missing the \"decisions\" list"];
  if (!g.main || !mediaOk(g.main.src)) out.push("\"main.src\" must be a file like film/404-main.mp4");
  const length = g.main?.durationSec;
  if (typeof length !== "number" || length <= 0) out.push("\"main.durationSec\" must be the length of the main film in seconds");
  const seen = new Set<number>();
  let last = -1;
  for (const d of g.decisions) {
    const name = `decision ${d?.n}`;
    if (!d || !Number.isInteger(d.n) || d.n < 1 || d.n > 4) { out.push(`a decision has a bad "n": ${JSON.stringify(d?.n)} (must be 1-4)`); continue; }
    if (seen.has(d.n)) out.push(`${name} appears twice`);
    seen.add(d.n);
    if (typeof d.atSec !== "number" || d.atSec < 0 || (typeof length === "number" && d.atSec >= length)) out.push(`${name}: "atSec" must be a time inside the main film`);
    else if (d.atSec <= last) out.push(`${name}: the decisions must be in the order they happen in the film`);
    else last = d.atSec;
    if (typeof d.timeoutSec !== "number" || d.timeoutSec < 3 || d.timeoutSec > 300) out.push(`${name}: "timeoutSec" must be between 3 and 300`);
    if (!Array.isArray(d.options) || d.options.length !== 2 || d.options.some((o) => !o || typeof o.id !== "string" || typeof o.label !== "string" || !o.label.trim())) {
      out.push(`${name}: needs exactly two options, each with an "id" and a "label"`);
      continue;
    }
    if (defaultOf(d) === null) out.push(`${name}: "default" must be the id of one of its two options`);
    for (const o of d.options) {
      if (o.action === "continue") continue;
      if (o.action !== "branch") { out.push(`${name}, option "${o.id}": "action" must be "continue" or "branch"`); continue; }
      if (!mediaOk(o.branch)) out.push(`${name}, option "${o.id}": "branch" must be a file like film/branches/clip.mp4`);
      if (typeof o.resumeAtSec !== "number" || o.resumeAtSec < 0 || (typeof length === "number" && o.resumeAtSec >= length)) out.push(`${name}, option "${o.id}": "resumeAtSec" must be a time inside the main film`);
      // a return a moment before the stop is allowed: it gives the next line a breath of quiet before it starts
      else if (typeof d.atSec === "number" && o.resumeAtSec < d.atSec - 3) out.push(`${name}, option "${o.id}": "resumeAtSec" is more than 3 seconds before the decision`);
    }
  }
  if (g.outro && !mediaOk(g.outro.audio)) out.push("\"outro.audio\" must be a file like film/outro.m4a");
  return out;
}

export const decisionOf = (g: Graph, n: number | null | undefined) => g.decisions.find((d) => d.n === n);
/** every media file the film needs, for the start-up check */
export const mediaOf = (g: Graph): string[] => [
  g.main.src,
  ...g.decisions.flatMap((d) => d.options.map((o) => o.branch)),
  g.outro?.audio,
].filter((f): f is string => typeof f === "string");

/** The built-in decisions, with name, labels, default and time taken from the graph where it has them. */
export function decisionsFrom(g: Graph | null, base: DecisionDef[]): DecisionDef[] {
  return base.map((d) => {
    const from = g ? decisionOf(g, d.n) : undefined;
    if (!from) return d;
    return { ...d, key: from.key ?? d.key, options: [from.options[0].label, from.options[1].label], def: defaultOf(from) ?? 0, timeoutSec: from.timeoutSec };
  });
}
