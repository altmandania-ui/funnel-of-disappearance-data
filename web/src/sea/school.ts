/**
 * The school. Every fish keeps a little apart from its neighbours, turns the way they turn and
 * stays with them, and is carried by the water. When something comes near, the ones that see it
 * flee, and the alarm passes from fish to fish, so the school moves as a wave.
 *
 * Some cannot: the heavy ones are slow, do not catch the alarm, and are left where they were.
 */
import { BENDS, cell, rng, type Stamps } from "./fish";
import type { Flow } from "./water";

export interface Fish {
  x: number; y: number; vx: number; vy: number;
  size: number; kind: number; many: number; beat: number; pace: number;
  heavy: boolean; fear: number; ink: number;
  /** swimming, leaving the drawing for good, gone, or held still while it is read */
  state: "swim" | "fade" | "gone" | "held";
}
export interface Presence { x: number; y: number; on: boolean }

const REACH = 46; // how far a fish looks for its neighbours

export class School {
  fish: Fish[] = [];
  /** 0 while someone is moving the cursor, rising to 1 when the room has gone quiet */
  calm = 0;
  /** a place the school keeps clear: where a quote is being read */
  clear: { x: number; y: number; w: number; h: number } | null = null;
  private r = rng(2021);
  private cols: number; private rows: number; private grid: Int32Array; private next: Int32Array;
  private v: [number, number] = [0, 0];

  constructor(private w: number, private h: number, count: number, heavy: number, private flow: Flow) {
    const r = this.r;
    for (let i = 0; i < count; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()), size = r() < 0.5 ? 0 : r() < 0.72 ? 1 : 2;
      this.fish.push({ x: w * (0.5 + Math.cos(a) * d * 0.45), y: h * (0.5 + Math.sin(a) * d * 0.42), vx: -1, vy: (r() - 0.5) * 0.4, size, kind: Math.floor(r() * 3), many: Math.floor(r() * 3), beat: r() * 6.28, pace: 0.85 + r() * 0.3 + size * 0.12, heavy: false, fear: 0, ink: 1, state: "swim" });
    }
    // which fish are the heavy ones is drawn by lot: it changes nothing about how many there are
    const order = this.fish.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
    for (let i = 0; i < heavy; i++) this.fish[order[i]!]!.heavy = true;
    this.fish.sort((a, b) => a.size - b.size); // far ones first, near ones over them
    this.cols = Math.ceil(w / REACH) + 1; this.rows = Math.ceil(h / REACH) + 1;
    this.grid = new Int32Array(this.cols * this.rows); this.next = new Int32Array(count);
  }

  step(dt: number, time: number, hand: Presence) {
    const { fish, grid, next, cols, rows, w, h, v } = this;
    grid.fill(-1);
    for (let i = 0; i < fish.length; i++) {
      const f = fish[i]!;
      if (f.state === "gone") continue;
      const c = Math.min(cols - 1, Math.max(0, Math.floor(f.x / REACH))) + Math.min(rows - 1, Math.max(0, Math.floor(f.y / REACH))) * cols;
      next[i] = grid[c]!; grid[c] = i;
    }
    // the school has a middle that wanders, so it stays one body and crosses the plate slowly
    const mx = w * (0.5 + 0.2 * Math.sin(time * 0.05)), my = h * (0.5 + 0.16 * Math.sin(time * 0.071 + 1));
    const calm = this.calm, zone = this.clear;
    for (let i = 0; i < fish.length; i++) {
      const f = fish[i]!;
      if (f.state === "gone" || f.state === "held") continue;
      if (f.state === "fade") { f.ink -= dt / 360; if (f.ink <= 0) { f.ink = 0; f.state = "gone"; continue; } }
      let ax = 0, ay = 0, sx = 0, sy = 0, cx = 0, cy = 0, n = 0, alarm = 0;
      const gx = Math.floor(f.x / REACH), gy = Math.floor(f.y / REACH), near = 25 + f.size * 7;
      for (let j = Math.max(0, gy - 1); j <= Math.min(rows - 1, gy + 1); j++) for (let k = Math.max(0, gx - 1); k <= Math.min(cols - 1, gx + 1); k++) {
        for (let o = grid[j * cols + k]!; o >= 0 && n < 26; o = next[o]!) {
          if (o === i) continue;
          const g = fish[o]!, dx = g.x - f.x, dy = g.y - f.y, d2 = dx * dx + dy * dy;
          if (d2 > REACH * REACH || d2 === 0) continue;
          const d = Math.sqrt(d2);
          if (d < near) { sx -= (dx / d) * (1 - d / near); sy -= (dy / d) * (1 - d / near); }
          ax += g.vx; ay += g.vy; cx += dx; cy += dy; n++;
          if (g.fear > alarm && !g.heavy) alarm = g.fear;
        }
      }
      let fx = sx * 0.2, fy = sy * 0.26;
      if (n) { fx += (ax / n - f.vx) * 0.055 + (cx / n) * (f.heavy ? 0.0003 : 0.0009); fy += (ay / n - f.vy) * 0.055 + (cy / n) * (f.heavy ? 0.0003 : 0.0009); }
      this.flow.at(f.x, f.y, v);
      fx += v[0] * 0.045; fy += v[1] * 0.045;
      // only a fish that has strayed far from the middle is drawn back to it
      const ex = (f.x - mx) / (w * 0.4), ey = (f.y - my) / (h * 0.36), out = ex * ex + ey * ey - 1;
      if (out > 0) { const pull = Math.min(1, out) * 0.05; fx -= ex * pull; fy -= ey * pull; }
      // the edge of the plate
      const edge = 70;
      if (f.x < edge) fx += (edge - f.x) * 0.004; else if (f.x > w - edge) fx -= (f.x - (w - edge)) * 0.004;
      if (f.y < edge) fy += (edge - f.y) * 0.004; else if (f.y > h - edge) fy -= (f.y - (h - edge)) * 0.004;
      if (zone && f.x > zone.x - 30 && f.x < zone.x + zone.w + 30 && f.y > zone.y - 30 && f.y < zone.y + zone.h + 30) {
        const dx = f.x - (zone.x + zone.w / 2), dy = f.y - (zone.y + zone.h / 2);
        fx += Math.sign(dx || 1) * 0.12 * (Math.abs(dx) / zone.w + 0.2); fy += Math.sign(dy || 1) * 0.3;
      }
      // the presence
      let held = 1;
      if (hand.on) {
        const dx = f.x - hand.x, dy = f.y - hand.y, d = Math.hypot(dx, dy) || 1, R = 230;
        if (d < R) {
          const k = Math.pow(1 - d / R, 1.4);
          if (f.heavy) { fx += (dx / d) * k * 0.03; fy += (dy / d) * k * 0.03; held = 1 - k * 0.85; } // it tries, and barely moves
          else { fx += (dx / d) * k * 0.95; fy += (dy / d) * k * 0.95; f.fear = Math.max(f.fear, Math.min(1, k * 2.2)); }
        }
      }
      if (!f.heavy) { if (alarm * 0.9 > f.fear) f.fear += (alarm * 0.9 - f.fear) * 0.3; f.fear = Math.max(0, f.fear - 0.011 * dt); if (n && alarm > 0.3) { fx += (ax / n - f.vx) * 0.1 * alarm; fy += (ay / n - f.vy) * 0.1 * alarm; } }
      f.vx += fx * dt; f.vy += fy * dt;
      const speed = Math.hypot(f.vx, f.vy) || 0.001, want = f.heavy ? f.pace * 0.42 * held * (1 - calm * 0.3) : f.pace * (1 + 2.7 * f.fear) * (1 - calm * 0.38), s = speed + (want - speed) * 0.09 * dt;
      f.vx = (f.vx / speed) * s; f.vy = (f.vy / speed) * s;
      // fish do not swim straight up or down for long
      f.vy *= 1 - 0.012 * dt;
      f.x += f.vx * dt; f.y += f.vy * dt;
      f.beat += (0.12 + s * 0.11) * dt;
    }
  }

  draw(ctx: CanvasRenderingContext2D, scale: number, sheets: Stamps[], green: Stamps[], boil: number) {
    const depth = [0.62, 0.82, 1];
    for (let i = 0; i < this.fish.length; i++) {
      const f = this.fish[i]!;
      if (f.state === "gone" || f.ink <= 0) continue;
      const s = (f.heavy ? green : sheets)[f.size]!, bend = Math.floor(((f.beat % 6.2832) / 6.2832) * BENDS), [sx, sy] = cell(s, f.kind, f.many, boil + i, bend);
      // the stamp faces left and stands upright; it is turned over to face the way it runs, and leans a little uphill or down
      const flip = f.vx > 0 ? -1 : 1, t = Math.max(-0.25, Math.min(0.25, f.vy * 0.06)) * -flip, co = Math.cos(t) * scale, si = Math.sin(t) * scale;
      ctx.setTransform(co * flip, si * flip, -si, co, f.x * scale, f.y * scale);
      ctx.globalAlpha = depth[f.size]! * f.ink;
      ctx.drawImage(s.sheet, sx, sy, s.cw, s.ch, -s.cw / s.scale * 0.5, -s.ch / s.scale / 2, s.cw / s.scale, s.ch / s.scale);
    }
    ctx.globalAlpha = 1;
  }

  /** a sudden fright at a point: everyone who can run, runs from it */
  scare(x: number, y: number) { for (const f of this.fish) if (!f.heavy && f.state === "swim") { const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1, k = Math.max(0.25, 1 - d / 900); f.fear = 1; f.vx += (dx / d) * 5 * k; f.vy += (dy / d) * 5 * k; } }
  /** the heavy fish nearest a point, within `reach` */
  heavyNear(x: number, y: number, reach: number): Fish | null {
    let best: Fish | null = null, bd = reach;
    for (const f of this.fish) if (f.heavy && f.state === "swim") { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } }
    return best;
  }
  /** one fish leaves the drawing: chosen by lot among those still swimming */
  loseOne(): boolean {
    const pool = this.fish.filter((f) => f.state === "swim");
    if (!pool.length) return false;
    pool[Math.floor(this.r() * pool.length)]!.state = "fade";
    return true;
  }
  left() { return this.fish.reduce((n, f) => n + (f.state === "swim" || f.state === "held" ? 1 : 0), 0); }
}
