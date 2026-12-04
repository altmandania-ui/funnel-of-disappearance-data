/**
 * The third way of seeing: a hundred people on a floor, and strings from above. Whoever has no
 * string steps away from the mouse and takes their time coming back. Whoever has one is pulled
 * back at once: they go as far as the string lets them, and it draws tight.
 * How many have a string is given from outside; which ones is drawn by lot.
 */
import { KINDS, drawLines, rng, runnerLines, type Line, type Pt } from "./fish";

export interface Soul { hx: number; x: number; v: number; y: number; h: number; tied: boolean; seed: number; stride: number; away: number }

export class Strings {
  souls: Soul[] = [];
  constructor(private w: number, private height: number, count: number, tied: number) {
    const r = rng(39), rows = count > 60 ? 2 : 1, per = Math.ceil(count / rows), tall = Math.min(height * 0.2, (w / per) * 2.3);
    for (let i = 0; i < count; i++) { const row = i % rows, k = Math.floor(i / rows), x = ((k + 0.5 + (row ? 0.5 : 0) * 0.6) / (per + 0.3)) * w; this.souls.push({ hx: x, x, v: 0, y: height * (rows > 1 ? (row ? 0.92 : 0.62) : 0.85), h: tall * (0.9 + r() * 0.2), tied: false, seed: i + 1, stride: r() * 6, away: 0 }); }
    const order = this.souls.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
    for (let i = 0; i < tied; i++) this.souls[order[i]!]!.tied = true;
  }
  step(dt: number, hand: { x: number; y: number; on: boolean }) {
    for (const s of this.souls) {
      let f = 0;
      if (hand.on) { const dx = s.x - hand.x, dy = s.y - s.h * 0.5 - hand.y, d = Math.hypot(dx, dy), R = 170; if (d < R) { f = Math.sign(dx || 1) * (1 - d / R) * 1.5; s.away = 150; } }
      if (s.tied) { f += (s.hx - s.x) * 0.045; const reach = s.h * 0.55; if (Math.abs(s.x - s.hx) > reach) { s.x = s.hx + Math.sign(s.x - s.hx) * reach; s.v *= -0.3; } } // the string: a pull that grows, and an end
      else { s.away = Math.max(0, s.away - dt); if (!s.away) f += Math.max(-0.5, Math.min(0.5, (s.hx - s.x) * 0.01)); } // free: no hurry to come back
      s.v = (s.v + f * dt) * Math.pow(s.tied ? 0.9 : 0.86, dt); s.x += s.v * dt; s.stride += Math.abs(s.v) * 0.22 * dt;
      if (!s.tied) s.x = Math.max(-40, Math.min(this.w + 40, s.x));
    }
  }
  /** everything, drawn afresh each time: there are few enough of them to draw each by hand */
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, boil: number) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const floor: Line[] = [], rowsY = [...new Set(this.souls.map((s) => s.y))];
    for (const y of rowsY) floor.push({ pts: Array.from({ length: 30 }, (_, i) => [(i / 29) * this.w, y + 1.5 + Math.sin(i * 1.7 + boil) * 0.4] as Pt), w: 0.8, a: 0.5 });
    drawLines(ctx, floor, ink);
    const plain: Line[] = [], tiedLines: Line[] = [];
    for (const s of this.souls) {
      const moving = Math.abs(s.v) > 0.25, facing = s.v > 0 ? -1 : 1, lines = runnerLines(0, 0, s.h, moving ? Math.cos(s.stride) : 0.2, KINDS[s.seed % KINDS.length]!, s.seed, boil % 3, moving ? Math.min(1, Math.abs(s.v) / 3) : 0);
      const out = s.tied ? tiedLines : plain;
      for (const l of lines) out.push({ pts: l.pts.map(([x, y]) => [s.x + x * facing, s.y - s.h / 2 + y] as Pt), w: Math.min(2.2, l.w * 1.15), a: l.a });
      if (s.tied) { // the string: from above, to between the shoulders. Slack when they stand where they belong, straight when they pull.
        const pull = Math.min(1, Math.abs(s.x - s.hx) / (s.h * 0.55)), top: Pt = [s.hx, 0], end: Pt = [s.x, s.y - s.h * 0.8], sag = (1 - pull) * 14 * Math.sin(boil * 0.7 + s.seed);
        tiedLines.push({ pts: Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [top[0] + (end[0] - top[0]) * t + Math.sin(Math.PI * t) * sag, top[1] + (end[1] - top[1]) * t] as Pt; }), w: 0.8 + pull * 0.7, a: 0.75 + pull * 0.25 });
      }
    }
    drawLines(ctx, plain, ink); drawLines(ctx, tiedLines, mark);
  }
  /** a string plucked at a point: its person is jerked sideways and swings back. Returns the one plucked, if a string was there. */
  pluck(x: number, y: number): Soul | null { let best: Soul | null = null, bd = 26; for (const s of this.souls) if (s.tied && y < s.y - s.h * 0.75) { const d = Math.abs(s.hx + (s.x - s.hx) * (y / (s.y - s.h * 0.8)) - x); if (d < bd) { bd = d; best = s; } } if (best) best.v += (best.hx > x ? 1 : -1) * 7; return best; }
  near(x: number, y: number, reach: number) { let best: Soul | null = null, bd = reach; for (const s of this.souls) { const d = Math.hypot(s.x - x, s.y - s.h * 0.5 - y); if (d < bd) { bd = d; best = s; } } return best; }
}
