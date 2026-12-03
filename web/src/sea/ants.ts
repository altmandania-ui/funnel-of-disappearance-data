/**
 * Ants on the ground, seen from above. They walk the trails the ground gives them; when something
 * comes near, they run. Some carry a load larger than themselves and cannot run.
 * How many carry is given from outside; which ones is drawn by lot.
 */
import { drawLines, rng, type Line, type Pt } from "./fish";
import type { Flow } from "./water";

/** An ant in line, its head to the left, its middle at 0, 0. `step` is which legs are forward; `load` puts its burden on its back. */
export function antLines(step: number, load: boolean, size: number, seed: number, boil: number): Line[] {
  const jit = rng(seed * 29 + boil * 811 + step * 5 + 1), s = size, out: Line[] = [];
  const pen = (pts: Pt[], w: number, a: number) => { const p1 = jit() * 6.3; out.push({ pts: pts.map(([x, y], i) => [x + Math.sin(p1 + i * 1.3) * 0.18, y + Math.cos(p1 + i) * 0.18] as Pt), w, a }); };
  const oval = (cx: number, rx: number, ry: number, w: number) => pen(Array.from({ length: 11 }, (_, i) => [cx + Math.cos((i / 10) * 6.5) * rx, Math.sin((i / 10) * 6.5) * ry] as Pt), w, 0.95);
  oval(-s * 0.34, s * 0.1, s * 0.09, 0.8); oval(-s * 0.1, s * 0.13, s * 0.07, 0.8); oval(s * 0.26, s * 0.22, s * 0.13, 0.9);
  for (let k = 0; k < 3; k++) pen([[s * (0.14 + k * 0.09), -s * 0.09], [s * (0.18 + k * 0.09), s * 0.09]], 0.4, 0.55); // the abdomen, hatched
  pen([[-s * 0.42, -s * 0.05], [-s * 0.55, -s * 0.16], [-s * 0.62, -s * 0.1]], 0.45, 0.8); pen([[-s * 0.42, s * 0.05], [-s * 0.55, s * 0.16], [-s * 0.62, s * 0.1]], 0.45, 0.8);
  for (let k = 0; k < 3; k++) for (const side of [-1, 1]) { const fwd = ((k + (side > 0 ? 1 : 0) + step) % 2 ? 1 : -1) * s * 0.07, x0 = -s * 0.18 + k * s * 0.09; pen([[x0, side * s * 0.05], [x0 + (k - 1) * s * 0.1 + fwd * 0.5, side * s * 0.2], [x0 + (k - 1) * s * 0.2 + fwd, side * s * 0.34]], 0.45, 0.8); }
  if (load) { // the load: a lump bigger than the ant, hatched
    const cx = s * 0.02, r = s * 0.42;
    pen(Array.from({ length: 13 }, (_, i) => [cx + Math.cos((i / 12) * 6.4) * r * (0.94 + jit() * 0.12), Math.sin((i / 12) * 6.4) * r * (0.94 + jit() * 0.12)] as Pt), 1, 1);
    for (let k = -3; k <= 3; k++) { const x = cx + (k / 3.6) * r, hh = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx))) * 0.9; pen([[x - r * 0.12, -hh], [x + r * 0.12, hh]], 0.45, 0.6); }
  }
  return out;
}

export interface AntStamps { sheet: HTMLCanvasElement; cell: number; scale: number }
const BOILS = 2;
export function antStamps(size: number, color: string, load: boolean, scale: number): AntStamps {
  const cell = Math.ceil(size * 1.5 * scale), sheet = document.createElement("canvas");
  sheet.width = cell * 2 * BOILS; sheet.height = cell;
  const ctx = sheet.getContext("2d")!;
  for (let b = 0; b < BOILS; b++) for (let st = 0; st < 2; st++) { ctx.setTransform(scale, 0, 0, scale, (b * 2 + st) * cell + cell / 2, cell / 2); drawLines(ctx, antLines(st, load, size, 3, b), color); }
  return { sheet, cell, scale };
}

export interface Ant { x: number; y: number; vx: number; vy: number; load: boolean; pace: number; walk: number; hold?: boolean }

export class Ants {
  ants: Ant[] = [];
  private v: [number, number] = [0, 0];
  constructor(private w: number, private h: number, count: number, loaded: number, private flow: Flow) {
    const r = rng(1930);
    for (let i = 0; i < count; i++) this.ants.push({ x: r() * w, y: r() * h, vx: -1, vy: 0, load: false, pace: 0.8 + r() * 0.5, walk: r() * 6 });
    const order = this.ants.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
    for (let i = 0; i < loaded; i++) this.ants[order[i]!]!.load = true;
  }
  step(dt: number, hand: { x: number; y: number; on: boolean }) {
    const { w, h, v } = this;
    for (const a of this.ants) {
      if (a.hold) continue; // someone is reading it
      this.flow.at(a.x, a.y, v);
      const d = Math.hypot(v[0], v[1]) || 1, wander = Math.sin(a.walk * 0.21 + a.pace * 40) * 0.9; // each ant strays a little from the trail, so they do not all end up on one line
      let fx = (v[0] / d - a.vx) * 0.05 - a.vy * wander * 0.05, fy = (v[1] / d - a.vy) * 0.05 + a.vx * wander * 0.05, speed = a.pace * (a.load ? 0.38 : 1);
      if (hand.on) { const dx = a.x - hand.x, dy = a.y - hand.y, hd = Math.hypot(dx, dy) || 1, R = 210; if (hd < R) { const k = 1 - hd / R; if (a.load) { fx += (dx / hd) * k * 0.05; fy += (dy / hd) * k * 0.05; } else { fx += (dx / hd) * k * 0.9; fy += (dy / hd) * k * 0.9; speed *= 1 + k * 3.2; } } }
      a.vx += fx * dt; a.vy += fy * dt;
      const sp = Math.hypot(a.vx, a.vy) || 1; a.vx /= sp; a.vy /= sp;
      a.x += a.vx * speed * dt; a.y += a.vy * speed * dt; a.walk += speed * 0.35 * dt;
      if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20; if (a.y < -20) a.y = h + 20; else if (a.y > h + 20) a.y = -20;
    }
  }
  draw(ctx: CanvasRenderingContext2D, scale: number, plain: AntStamps, loaded: AntStamps, boil: number) {
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < this.ants.length; i++) { // the loaded ones last, over the others
      const a = this.ants[i]!; if (a.load !== (pass === 1)) continue;
      const s = a.load ? loaded : plain, c = s.cell, ang = Math.atan2(a.vy, a.vx) + Math.PI, co = Math.cos(ang), si = Math.sin(ang);
      ctx.setTransform(co, si, -si, co, a.x * scale, a.y * scale);
      ctx.drawImage(s.sheet, (((boil + i) % BOILS) * 2 + (Math.floor(a.walk) % 2)) * c, 0, c, c, -c / 2, -c / 2, c, c);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  anyNear(x: number, y: number, reach: number) { return this.ants.some((a) => Math.hypot(a.x - x, a.y - y) < reach); }
  loadedNear(x: number, y: number, reach: number) { let best: Ant | null = null, bd = reach; for (const a of this.ants) if (a.load) { const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a; } } return best; }
}
