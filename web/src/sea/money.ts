/**
 * Money: the profit from forced labour, falling as coins at the speed it is really made. One coin
 * is a fixed sum; they drop from above and stack. The mouse can knock the stacks down. The coins
 * keep coming at the same rate whatever the mouse does: that rate is the figure.
 */
import { drawLines, rng, type Line, type Pt } from "./fish";

interface Coin { x: number; y: number; vx: number; vy: number; col: number; lying: boolean; spin: number }

export class Money {
  private cols: number; private heights: Int32Array; private coins: Coin[] = []; private owed = 0; private r = rng(236);
  private cw: number; private thick: number;
  /** `perSecond`: how many coins fall each second */
  constructor(private w: number, private h: number, private perSecond: number) {
    this.cols = Math.max(24, Math.round(w / 30)); this.cw = w / this.cols; this.thick = Math.max(3, h * 0.0062);
    this.heights = new Int32Array(this.cols);
  }
  /** the top of the tallest stack, for a note to point at */
  peak() { let best = 0; for (let i = 1; i < this.cols; i++) if (this.heights[i]! > this.heights[best]!) best = i; return { x: (best + 0.5) * this.cw, y: this.h - 6 - this.heights[best]! * this.thick }; }
  step(dt: number, hand: { x: number; y: number; on: boolean }) {
    this.owed += (this.perSecond * dt) / 60;
    while (this.owed >= 1) { this.owed--; const col = Math.floor(this.r() * this.cols); this.coins.push({ x: (col + 0.5) * this.cw, y: -10 - this.r() * 30, vx: 0, vy: 2 + this.r() * 2, col, lying: false, spin: this.r() * 6 }); }
    // when the stacks near the top, the whole floor sinks a coin's thickness: the pile never stops growing, the plate is only so tall
    if (Math.max(...this.heights) * this.thick > this.h * 0.72) for (let i = 0; i < this.cols; i++) this.heights[i] = Math.max(0, this.heights[i]! - 1);
    if (hand.on) { const c = Math.floor(hand.x / this.cw); for (let i = Math.max(0, c - 1); i <= Math.min(this.cols - 1, c + 1); i++) { const top = this.h - 6 - this.heights[i]! * this.thick; if (hand.y > top - 12 && this.heights[i]! > 0) { const n = Math.min(this.heights[i]!, 3); this.heights[i]! -= n; for (let k = 0; k < n; k++) this.coins.push({ x: (i + 0.5) * this.cw, y: top + k * this.thick, vx: (this.r() - 0.5) * 9, vy: -3 - this.r() * 5, col: -1, lying: false, spin: this.r() * 6 }); } } }
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i]!; c.vy += 0.32 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.spin += 0.2 * dt;
      if (c.col >= 0) { const top = this.h - 6 - this.heights[c.col]! * this.thick; if (c.y >= top - this.thick) { this.heights[c.col]!++; this.coins.splice(i, 1); } }
      else if (c.y > this.h + 30 || c.x < -30 || c.x > this.w + 30) this.coins.splice(i, 1); // knocked off the plate
    }
  }
  /** every stack comes down at once. The coins that are still falling keep falling. */
  shake() { for (let i = 0; i < this.cols; i++) { const top = this.h - 6 - this.heights[i]! * this.thick; for (let k = 0, n = Math.min(this.heights[i]!, 14); k < n; k++) this.coins.push({ x: (i + 0.5) * this.cw, y: top + k * this.thick, vx: (this.r() - 0.5) * 12, vy: -4 - this.r() * 9, col: -1, lying: false, spin: this.r() * 6 }); this.heights[i] = 0; } }
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, boil: number) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const lines: Line[] = [], falling: Line[] = [], cw = this.cw, t = this.thick, floor = this.h - 6, j = rng(boil % 3 + 9);
    lines.push({ pts: Array.from({ length: 24 }, (_, i) => [(i / 23) * this.w, floor + 1 + Math.sin(i * 1.9 + boil) * 0.4] as Pt), w: 0.9, a: 0.7 });
    for (let i = 0; i < this.cols; i++) { // a stack is drawn as its coins seen from the side: one short line each, and the two edges of the stack
      const n = this.heights[i]!, x0 = i * cw + cw * 0.14, x1 = (i + 1) * cw - cw * 0.14; if (!n) continue;
      for (let k = 1; k <= n; k++) { const y = floor - k * t, o = (j() - 0.5) * 1.6; lines.push({ pts: [[x0 + o, y], [(x0 + x1) / 2 + o, y + (j() - 0.5) * 0.5], [x1 + o, y]], w: 0.7, a: k === n ? 0.95 : 0.55 }); }
      lines.push({ pts: [[x0, floor], [x0 + (j() - 0.5), floor - n * t * 0.5], [x0, floor - n * t]], w: 0.6, a: 0.5 }, { pts: [[x1, floor], [x1 + (j() - 0.5), floor - n * t * 0.5], [x1, floor - n * t]], w: 0.6, a: 0.5 });
    }
    for (const c of this.coins) { const rx = (cw * 0.36) * Math.abs(Math.cos(c.spin)) + 1.5, ry = cw * 0.36; falling.push({ pts: Array.from({ length: 11 }, (_, i) => [c.x + Math.cos((i / 10) * 6.4) * rx, c.y + Math.sin((i / 10) * 6.4) * ry] as Pt), w: 0.9, a: 0.95 }); }
    drawLines(ctx, lines, ink); drawLines(ctx, falling, mark);
  }
}
