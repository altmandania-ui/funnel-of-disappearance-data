/**
 * Goods: the things themselves, on two shelves. Each is one product that is at risk of being made
 * with forced labour, drawn as the object you know: a phone, a shirt, a cup of coffee. Its size is
 * what the largest economies pay for it in a year. The mouse on a thing lifts it and opens its label.
 */
import { drawLines, rng, type Line, type Pt } from "./fish";

export interface Product { product: string; valueUsd: number; origins: { country: string; iso3: string | null; valueUsd: number }[]; importers: { country: string; iso3: string | null; valueUsd: number }[] }
export interface Crate { p: Product; x: number; y: number; s: number; lift: number }

const oval = (cx: number, cy: number, rx: number, ry: number, n = 14, from = 0, to = 6.45): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt; });
/** Each thing as pen lines in a square from 0,0 (top left) to 1,1. Drawn simply: enough to know it at a glance. */
const THINGS: Record<string, Pt[][]> = {
  electronics: [[[0.3, 0.06], [0.7, 0.06], [0.73, 0.09], [0.73, 0.93], [0.7, 0.96], [0.3, 0.96], [0.27, 0.93], [0.27, 0.09], [0.3, 0.06]], [[0.31, 0.14], [0.69, 0.14], [0.69, 0.84], [0.31, 0.84], [0.31, 0.14]], [[0.45, 0.1], [0.55, 0.1]], oval(0.5, 0.9, 0.025, 0.02, 8), [[0.37, 0.24], [0.63, 0.24]], [[0.37, 0.32], [0.57, 0.32]], [[0.37, 0.4], [0.61, 0.4]]],
  garments: [[[0.38, 0.1], [0.44, 0.16], [0.56, 0.16], [0.62, 0.1], [0.92, 0.26], [0.82, 0.44], [0.72, 0.38], [0.72, 0.94], [0.28, 0.94], [0.28, 0.38], [0.18, 0.44], [0.08, 0.26], [0.38, 0.1]], [[0.44, 0.16], [0.5, 0.24], [0.56, 0.16]], [[0.34, 0.86], [0.66, 0.86]]],
  "palm oil": [[[0.42, 0.04], [0.58, 0.04], [0.58, 0.16], [0.42, 0.16], [0.42, 0.04]], [[0.44, 0.16], [0.42, 0.26], [0.3, 0.4], [0.3, 0.96], [0.7, 0.96], [0.7, 0.4], [0.58, 0.26], [0.56, 0.16]], [[0.34, 0.52], [0.66, 0.52], [0.66, 0.8], [0.34, 0.8], [0.34, 0.52]], oval(0.5, 0.66, 0.07, 0.1, 10)],
  "solar panels": [[[0.2, 0.2], [0.96, 0.2], [0.8, 0.8], [0.04, 0.8], [0.2, 0.2]], [[0.45, 0.2], [0.29, 0.8]], [[0.7, 0.2], [0.54, 0.8]], [[0.15, 0.4], [0.91, 0.4]], [[0.09, 0.6], [0.85, 0.6]], [[0.42, 0.8], [0.42, 0.96]], [[0.3, 0.96], [0.54, 0.96]]],
  textiles: [oval(0.2, 0.5, 0.1, 0.26, 12), [[0.2, 0.24], [0.76, 0.24]], [[0.2, 0.76], [0.76, 0.76]], oval(0.76, 0.5, 0.1, 0.26, 10, -1.57, 1.57), [[0.8, 0.74], [0.9, 0.86], [0.84, 0.96], [0.94, 0.98]], [[0.32, 0.3], [0.32, 0.7]], [[0.46, 0.28], [0.46, 0.72]], [[0.6, 0.28], [0.6, 0.72]]],
  timber: [oval(0.22, 0.5, 0.14, 0.22, 12), oval(0.22, 0.5, 0.08, 0.13, 10), oval(0.22, 0.5, 0.03, 0.05, 8), [[0.22, 0.28], [0.84, 0.28]], [[0.22, 0.72], [0.84, 0.72]], oval(0.84, 0.5, 0.14, 0.22, 10, -1.57, 1.57), [[0.4, 0.38], [0.66, 0.38]], [[0.46, 0.56], [0.76, 0.56]]],
  fish: [[[0.06, 0.5], [0.2, 0.36], [0.42, 0.3], [0.62, 0.36], [0.76, 0.5], [0.94, 0.32], [0.9, 0.5], [0.94, 0.68], [0.76, 0.5], [0.62, 0.64], [0.42, 0.7], [0.2, 0.64], [0.06, 0.5]], oval(0.2, 0.47, 0.02, 0.02, 6), [[0.3, 0.38], [0.34, 0.5], [0.3, 0.62]], [[0.44, 0.3], [0.52, 0.2], [0.6, 0.35]]],
  gold: [[[0.2, 0.42], [0.8, 0.42], [0.94, 0.78], [0.06, 0.78], [0.2, 0.42]], [[0.2, 0.42], [0.3, 0.3], [0.9, 0.3], [0.8, 0.42]], [[0.9, 0.3], [1, 0.62], [0.94, 0.78]], [[0.36, 0.56], [0.64, 0.56]], [[0.33, 0.66], [0.67, 0.66]]],
  cattle: [oval(0.52, 0.48, 0.3, 0.18, 14), [[0.24, 0.42], [0.12, 0.3], [0.04, 0.36], [0.06, 0.48], [0.18, 0.52]], [[0.1, 0.3], [0.06, 0.2]], [[0.16, 0.3], [0.2, 0.2]], [[0.34, 0.62], [0.33, 0.92]], [[0.44, 0.65], [0.44, 0.92]], [[0.64, 0.65], [0.65, 0.92]], [[0.74, 0.6], [0.76, 0.92]], [[0.82, 0.44], [0.92, 0.56], [0.9, 0.7]], oval(0.56, 0.44, 0.08, 0.06, 8)],
  sugarcane: [[[0.3, 0.96], [0.32, 0.5], [0.3, 0.08]], [[0.38, 0.96], [0.4, 0.5], [0.38, 0.08]], [[0.3, 0.3], [0.38, 0.3]], [[0.31, 0.52], [0.39, 0.52]], [[0.31, 0.74], [0.39, 0.74]], [[0.56, 0.96], [0.6, 0.55], [0.64, 0.14]], [[0.64, 0.96], [0.68, 0.55], [0.72, 0.14]], [[0.6, 0.36], [0.68, 0.36]], [[0.58, 0.6], [0.66, 0.6]], [[0.57, 0.8], [0.65, 0.8]], [[0.34, 0.08], [0.2, 0.02]], [[0.34, 0.08], [0.48, 0]], [[0.68, 0.14], [0.86, 0.06]]],
  coffee: [[[0.2, 0.44], [0.72, 0.44], [0.68, 0.76], [0.56, 0.84], [0.36, 0.84], [0.24, 0.76], [0.2, 0.44]], oval(0.76, 0.58, 0.1, 0.1, 10, -1.4, 1.4), [[0.08, 0.9], [0.84, 0.9]], [[0.36, 0.34], [0.4, 0.24], [0.34, 0.14]], [[0.5, 0.34], [0.54, 0.24], [0.48, 0.14]]],
  cocoa: [[[0.1, 0.5], [0.3, 0.3], [0.56, 0.26], [0.92, 0.5], [0.56, 0.74], [0.3, 0.7], [0.1, 0.5]], [[0.14, 0.5], [0.5, 0.42], [0.88, 0.5]], [[0.14, 0.5], [0.5, 0.58], [0.88, 0.5]], [[0.26, 0.36], [0.6, 0.32]], [[0.26, 0.64], [0.6, 0.68]], [[0.1, 0.5], [0.02, 0.44]]],
  rice: [[[0.1, 0.5], [0.9, 0.5], [0.76, 0.84], [0.24, 0.84], [0.1, 0.5]], oval(0.5, 0.5, 0.36, 0.22, 12, 3.14, 6.28), [[0.3, 0.42], [0.34, 0.4]], [[0.46, 0.36], [0.5, 0.34]], [[0.62, 0.42], [0.66, 0.4]], [[0.4, 0.46], [0.44, 0.44]], [[0.56, 0.46], [0.6, 0.44]], [[0.3, 0.9], [0.7, 0.9]], [[0.62, 0.28], [0.96, 0.06]], [[0.68, 0.32], [0.99, 0.12]]],
  coal: [[[0.14, 0.7], [0.2, 0.4], [0.42, 0.22], [0.7, 0.26], [0.88, 0.5], [0.8, 0.78], [0.46, 0.86], [0.14, 0.7]], [[0.2, 0.4], [0.46, 0.5], [0.7, 0.26]], [[0.46, 0.5], [0.46, 0.86]], [[0.46, 0.5], [0.88, 0.5]], [[0.28, 0.56], [0.36, 0.72]], [[0.58, 0.62], [0.7, 0.7]]],
};

export class Goods {
  crates: Crate[] = []; private shelves: number[] = [];
  constructor(private w: number, private h: number, products: Product[]) {
    // the side of a thing: by the square root of its value, so its face is in proportion; the smallest are kept large enough to know
    const big = Math.max(...products.map((p) => p.valueUsd)), top = Math.min(h * 0.46, w * 0.2), side = (p: Product) => Math.max(top * 0.2, top * Math.sqrt(p.valueUsd / big));
    let x = w * 0.36, base = h * 0.6; // the first shelf starts clear of the note that names the total
    this.shelves = [base, h * 0.9];
    for (const p of products) { const s = side(p); if (x + s > w * 0.98) { x = w * 0.06; base = this.shelves[1]!; } this.crates.push({ p, x, y: base, s, lift: 0 }); x += s + Math.max(14, w * 0.014); }
  }
  at(x: number, y: number) { return this.crates.find((c) => x >= c.x && x <= c.x + c.s && y <= c.y + 30 && y >= c.y - c.s) ?? null; }
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, boil: number, hot: Crate | null, label: (p: Product) => string, font: (px: number) => string) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const lines: Line[] = [], lit: Line[] = [];
    for (const y of this.shelves) lines.push({ pts: Array.from({ length: 30 }, (_, i) => [this.w * 0.02 + (i / 29) * this.w * 0.96, y + 2 + Math.sin(i * 1.5 + boil) * 0.4] as Pt), w: 1.1, a: 0.8 }, { pts: [[this.w * 0.02, y + 9], [this.w * 0.5, y + 9.5], [this.w * 0.98, y + 9]], w: 0.6, a: 0.4 });
    for (const c of this.crates) {
      c.lift += ((c === hot ? 1 : 0) - c.lift) * 0.2;
      const j = rng(c.p.product.length * 77 + (boil % 3)), amp = Math.min(1.1, c.s * 0.012), out = c === hot ? lit : lines, y0 = c.y - c.s - c.lift * 14, nib = Math.max(0.8, Math.min(2, c.s * 0.012));
      for (const stroke of THINGS[c.p.product] ?? [[[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9], [0.1, 0.1]]]) out.push({ pts: stroke.map(([u, v]) => [c.x + u * c.s + (j() - 0.5) * amp, y0 + v * c.s + (j() - 0.5) * amp] as Pt), w: nib, a: 0.95 });
      if (c.lift > 0.05) lines.push({ pts: [[c.x + c.s * 0.2, c.y + 1], [c.x + c.s * 0.5, c.y + 1.4], [c.x + c.s * 0.8, c.y + 1]], w: 1.4, a: 0.35 * c.lift }); // where it stood
    }
    drawLines(ctx, lines, ink); drawLines(ctx, lit, mark);
    // its name, written under it on the shelf's edge
    ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.direction = "ltr";
    for (const c of this.crates) { ctx.font = font(Math.max(11, Math.min(26, c.s * 0.11))); ctx.fillStyle = c === hot ? mark : ink; ctx.globalAlpha = 0.95; ctx.fillText(label(c.p), c.x + c.s / 2, c.y + 14); }
    ctx.globalAlpha = 1;
  }
}
