/**
 * Countries: a field. Every country in the index is one stalk, and it stands as tall as its rate:
 * how many of every thousand residents live in modern slavery. The field moves in the wind; the
 * mouse parts it, and the stalk nearest the mouse says which country it is.
 */
import { drawLines, type Line, type Pt } from "./fish";
import { noise } from "./water";

export interface Land { iso3: string; name: string; rate: number; people: number }
export interface Stalk { c: Land; x: number; h: number; lean: number; v: number }

export class Field {
  stalks: Stalk[] = [];
  readonly floor: number; gust = 0;
  constructor(private w: number, private h: number, lands: Land[]) {
    const list = [...lands].sort((a, b) => a.rate - b.rate), top = Math.max(...list.map((c) => c.rate));
    this.floor = h * 0.93;
    list.forEach((c, i) => this.stalks.push({ c, x: w * 0.03 + (w * 0.94 * (i + 0.5)) / list.length, h: Math.max(8, Math.sqrt(c.rate / top) * h * 0.8), lean: 0, v: 0 })); // by the square root of the rate, so the low stalks can still be told apart; the caption says so
  }
  near(x: number, y: number) { let best: Stalk | null = null, bd = 40; for (const s of this.stalks) { if (y < this.floor - s.h - 30) continue; const d = Math.abs(s.x + s.lean * 0.6 - x); if (d < bd) { bd = d; best = s; } } return best; }
  top(s: Stalk) { return { x: s.x + s.lean, y: this.floor - s.h }; }
  step(dt: number, time: number, hand: { x: number; y: number; on: boolean }) {
    this.gust *= Math.pow(0.97, dt);
    for (const s of this.stalks) {
      const wind = noise(s.x * 0.004, time * 0.35, 3) * (10 + s.h * 0.05) + this.gust * (s.h * 0.2 + 12);
      let push = 0;
      if (hand.on && hand.y > this.floor - s.h - 20) { const d = s.x + s.lean - hand.x; if (Math.abs(d) < 70) push = Math.sign(d || 1) * (1 - Math.abs(d) / 70) * 34; }
      s.v += ((wind + push - s.lean) * 0.06) * dt; s.v *= Math.pow(0.86, dt); s.lean += s.v * dt;
    }
  }
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, boil: number, hot: Stalk | null, always: string) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const plain: Line[] = [], lit: Line[] = [], floor = this.floor;
    plain.push({ pts: Array.from({ length: 30 }, (_, i) => [(i / 29) * this.w, floor + 1.5 + Math.sin(i * 1.7 + boil) * 0.4] as Pt), w: 1, a: 0.8 });
    for (const s of this.stalks) {
      const out = s === hot || s.c.iso3 === always ? lit : plain, n = Math.max(3, Math.round(s.h / 40) + 2);
      const stem = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [s.x + s.lean * t * t, floor - s.h * t] as Pt; }), tip = stem[n]!;
      out.push({ pts: stem, w: 1 + Math.min(1.2, s.h / 260), a: 0.9 });
      out.push({ pts: [[tip[0] - 2.4, tip[1] + 3], [tip[0], tip[1] - 4], [tip[0] + 2.4, tip[1] + 3]], w: 0.9, a: 0.9 }); // the head of the stalk
      if (s.h > 60) for (let k = 1; k < n; k += 2) { const p = stem[k]!, side = k % 4 === 1 ? 1 : -1; out.push({ pts: [p, [p[0] + side * 7, p[1] - 7]], w: 0.6, a: 0.6 }); } // leaves
    }
    drawLines(ctx, plain, ink); drawLines(ctx, lit, mark);
  }
}
