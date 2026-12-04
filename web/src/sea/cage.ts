/**
 * Control: one person behind bars. Each bar is one way people are held, and it is as thick as the
 * share of identified victims it was used on. The bars are not rigid: the mouse can push them and
 * they spring back, ringing. None of them breaks.
 */
import { KINDS, drawLines, runnerLines, type Line, type Pt } from "./fish";

export interface Means { name: string; count: number; share: number }
export interface Bar { m: Means; x: number; w: number; bend: number; v: number }

export class Cage {
  bars: Bar[] = [];
  constructor(private w: number, private h: number, means: Means[]) {
    const list = [...means].sort((a, b) => b.share - a.share), gap = (w * 0.74) / list.length;
    list.forEach((m, i) => this.bars.push({ m, x: w * 0.13 + gap * (i + 0.5), w: 6 + m.share * 70, bend: 0, v: 0 }));
  }
  near(x: number) { let best: Bar | null = null, bd = 60; for (const b of this.bars) { const d = Math.abs(b.x + b.bend - x); if (d < bd) { bd = d; best = b; } } return best; }
  /** a knock on a bar: it swings and rings */
  strike(b: Bar, force: number) { b.v += force; }
  step(dt: number, hand: { x: number; y: number; vx?: number; on: boolean }, lastX: number) {
    for (const b of this.bars) {
      if (hand.on && hand.y > this.h * 0.08 && hand.y < this.h * 0.86) { const d = hand.x - (b.x + b.bend); if (Math.abs(d) < b.w / 2 + 14) b.v += (hand.x - lastX) * 0.5 - Math.sign(d || 1) * 0.6; } // the hand pushes it the way it moves
      b.v += -b.bend * 0.09 * dt; b.v *= Math.pow(0.93, dt); b.bend += b.v * dt; b.bend = Math.max(-46, Math.min(46, b.bend));
    }
  }
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, boil: number, hot: Bar | null, font: (px: number) => string, pct: (m: Means) => string) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const top = this.h * 0.07, bottom = this.h * 0.8, person: Line[] = [], bars: Line[] = [], lit: Line[] = [], who = this.h * 0.56;
    for (const l of runnerLines(this.w / 2, bottom - who / 2, who, 0.15, KINDS[0]!, 7, boil % 3, 0)) person.push({ pts: l.pts, w: Math.min(3, l.w * 1.2), a: l.a * 0.8 });
    bars.push({ pts: [[this.w * 0.06, top], [this.w / 2, top + Math.sin(boil) * 0.5], [this.w * 0.94, top]], w: 1.6, a: 0.9 }, { pts: [[this.w * 0.06, bottom], [this.w / 2, bottom + Math.cos(boil) * 0.5], [this.w * 0.94, bottom]], w: 1.6, a: 0.9 });
    for (const b of this.bars) {
      const out = b === hot ? lit : bars, edge = (side: number): Pt[] => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [b.x + side * b.w / 2 + Math.sin(Math.PI * t) * b.bend, top + (bottom - top) * t] as Pt; });
      out.push({ pts: edge(-1), w: 1.3, a: 0.95 }, { pts: edge(1), w: 1.3, a: 0.95 });
      for (let y = top + 8, k = 0; y < bottom - 4; y += 9, k++) { const t = (y - top) / (bottom - top), cx = b.x + Math.sin(Math.PI * t) * b.bend; out.push({ pts: [[cx - b.w / 2 + 1, y + 3], [cx + b.w / 2 - 1, y - 3]], w: 0.5, a: 0.4 }); } // the bar's iron, hatched
    }
    drawLines(ctx, person, ink); drawLines(ctx, bars, ink); drawLines(ctx, lit, mark);
    // under each bar: how many of every hundred, and its name, broken into short lines so neighbours do not run into each other
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    const gap = this.bars.length > 1 ? Math.abs(this.bars[1]!.x - this.bars[0]!.x) : this.w, big = Math.max(22, this.h * 0.055), small = Math.max(11, this.h * 0.02);
    for (const b of this.bars) {
      ctx.fillStyle = b === hot ? mark : ink; ctx.globalAlpha = 1; ctx.direction = "ltr"; ctx.font = font(big); ctx.fillText(pct(b.m), b.x, bottom + 12);
      ctx.globalAlpha = 0.9; ctx.font = `700 ${Math.round(small)}px Atlas, sans-serif`;
      const rows: string[] = []; let row = "";
      for (const word of b.m.name.split(" ")) { const next = row ? `${row} ${word}` : word; if (row && ctx.measureText(next).width > gap - 18) { rows.push(row); row = word; } else row = next; }
      rows.push(row); rows.forEach((text, k) => ctx.fillText(text, b.x, bottom + 16 + big + k * small * 1.25));
    }
    ctx.globalAlpha = 1;
  }
}
