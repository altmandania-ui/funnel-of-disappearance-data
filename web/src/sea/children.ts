/**
 * Children: a line of people carrying loads. They walk bent under sacks, one after another. One in
 * so many of them is a child, and the child carries the same sack as everyone else.
 * How many are children is given from outside. Which places in the line they have is drawn by lot.
 */
import { drawLines, rng, type Line, type Pt } from "./fish";
import { figure } from "./figure";

export interface Porter { x: number; h: number; child: boolean; seed: number; stride: number; pace: number }

export class Children {
  people: Porter[] = [];
  readonly floor: number; private span: number; private sack: number;
  /** `count` people in the line, of whom every `oneIn`-th is a child. `dir`: -1 walks to the left, 1 to the right. */
  constructor(private w: number, private height: number, count: number, oneIn: number, private dir: number) {
    const r = rng(8), adult = Math.min(height * 0.5, (w / 9) * 1.9), kids = Math.round(count / oneIn);
    this.floor = height * 0.88; this.span = Math.max(w * 1.15, count * adult * 0.62); this.sack = adult * 0.2;
    const order = Array.from({ length: count }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
    const small = new Set(order.slice(0, kids));
    for (let i = 0; i < count; i++) this.people.push({ x: (this.span * (i + 0.5)) / count, h: small.has(i) ? adult * (0.56 + r() * 0.06) : adult * (0.92 + r() * 0.12), child: small.has(i), seed: i + 3, stride: r() * 6, pace: 0.9 + r() * 0.2 });
  }
  step(dt: number, held: Porter | null) {
    for (const p of this.people) {
      if (p === held) continue; // someone is being looked at: they stand
      p.x += this.dir * 0.55 * dt; p.stride += 0.05 * p.pace * dt;
      if (p.x < -this.w * 0.08) p.x += this.span; else if (p.x > this.w * 1.08) p.x -= this.span;
    }
  }
  near(x: number, y: number) { let best: Porter | null = null, bd = 90; for (const p of this.people) { if (y < this.floor - p.h - this.sack * 2 || y > this.floor + 20) continue; const d = Math.abs(p.x - x); if (d < bd) { bd = d; best = p; } } return best; }
  /** a child on the plate, for a note to point at */
  aChild() { return this.people.filter((p) => p.child && p.x > this.w * 0.1 && p.x < this.w * 0.9)[0] ?? null; }
  top(p: Porter) { return { x: p.x, y: this.floor - p.h - this.sack * 0.9 }; }
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, boil: number, hot: Porter | null) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const ground: Line[] = [], plain: Line[] = [], lit: Line[] = [], floor = this.floor;
    ground.push({ pts: Array.from({ length: 30 }, (_, i) => [(i / 29) * this.w, floor + 2 + Math.sin(i * 1.7 + boil) * 0.5] as Pt), w: 1.1, a: 0.8 });
    for (let k = 0; k < 40; k++) { const gx = ((k * 97.3) % this.w), gy = floor + 8 + ((k * 31) % 26); ground.push({ pts: [[gx, gy], [gx + 14 + (k % 5) * 6, gy + 0.5]], w: 0.5, a: 0.35 }); } // the ground they walk on
    for (const p of this.people) {
      if (p.x < -160 || p.x > this.w + 160) continue;
      const lines = figure(0, 0, p.h, { stride: Math.sin(p.stride), lean: p.child ? 0.5 : 0.36, child: p.child, sack: this.sack }, p.seed, boil % 3), out = p.child || p === hot ? lit : plain;
      for (const l of lines) out.push({ pts: l.pts.map(([px, py]) => [p.x - this.dir * px, floor + py] as Pt), w: l.w, a: l.a });
    }
    drawLines(ctx, ground, ink); drawLines(ctx, plain, ink); drawLines(ctx, lit, mark);
  }
}
