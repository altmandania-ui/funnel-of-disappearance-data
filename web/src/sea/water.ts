/**
 * The water and the paper. The water is a slow flow field, drawn as long thin lines that follow
 * it, the way an engraver cuts water. It is redrawn a few times a second, never every frame: the
 * small jump between redraws is the hand in it.
 */
import { rng } from "./fish";

// ---- gradient noise in three dimensions (the third is time)
const PERM = (() => { const r = rng(1857), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j]!, p[i]!]; } return new Uint8Array([...p, ...p]); })();
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h: number, x: number, y: number, z: number) => { const u = (h & 15) < 8 ? x : y, v = (h & 15) < 4 ? y : (h & 15) === 12 || (h & 15) === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
export function noise(x: number, y: number, z: number): number {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), v = fade(y), w = fade(z), A = PERM[X]! + Y, AA = PERM[A]! + Z, AB = PERM[A + 1]! + Z, B = PERM[X + 1]! + Y, BA = PERM[B]! + Z, BB = PERM[B + 1]! + Z;
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return mix(mix(mix(grad(PERM[AA]!, x, y, z), grad(PERM[BA]!, x - 1, y, z), u), mix(grad(PERM[AB]!, x, y - 1, z), grad(PERM[BB]!, x - 1, y - 1, z), u), v),
    mix(mix(grad(PERM[AA + 1]!, x, y, z - 1), grad(PERM[BA + 1]!, x - 1, y, z - 1), u), mix(grad(PERM[AB + 1]!, x, y - 1, z - 1), grad(PERM[BB + 1]!, x - 1, y - 1, z - 1), u), v), w);
}

/** The flow: the curl of the noise, so the water never piles up or thins out, plus a slow set to one side. */
export class Flow {
  private gx: Float32Array; private gy: Float32Array; private cols: number; private rows: number;
  constructor(readonly w: number, readonly h: number, private readonly cellSize = 36) {
    this.cols = Math.ceil(w / cellSize) + 2; this.rows = Math.ceil(h / cellSize) + 2;
    this.gx = new Float32Array(this.cols * this.rows); this.gy = new Float32Array(this.cols * this.rows);
  }
  update(time: number) {
    const s = 0.0021 * this.cellSize, e = 0.35;
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) {
      const x = i * s, y = j * s * 1.5, k = j * this.cols + i;
      this.gx[k] = (noise(x, y + e, time) - noise(x, y - e, time)) / (2 * e) - 0.3;
      this.gy[k] = -(noise(x + e, y, time) - noise(x - e, y, time)) / (2 * e);
    }
  }
  /** the flow at a point, written into `out` */
  at(x: number, y: number, out: [number, number]) {
    const fx = Math.min(this.cols - 1.001, Math.max(0, x / this.cellSize)), fy = Math.min(this.rows - 1.001, Math.max(0, y / this.cellSize)), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * this.cols + i;
    out[0] = (this.gx[k]! * (1 - u) + this.gx[k + 1]! * u) * (1 - v) + (this.gx[k + this.cols]! * (1 - u) + this.gx[k + this.cols + 1]! * u) * v;
    out[1] = (this.gy[k]! * (1 - u) + this.gy[k + 1]! * u) * (1 - v) + (this.gy[k + this.cols]! * (1 - u) + this.gy[k + this.cols + 1]! * u) * v;
  }
}

/** The engraved water: each line starts somewhere, follows the flow for a while, and is carried along by it. */
export class Water {
  private x: Float32Array; private y: Float32Array; private age: Float32Array; private life: Float32Array;
  private r = rng(77);
  constructor(private flow: Flow, private count: number, private steps = 26, private stride = 7) {
    this.x = new Float32Array(count); this.y = new Float32Array(count); this.age = new Float32Array(count); this.life = new Float32Array(count);
    for (let i = 0; i < count; i++) { this.spawn(i); this.age[i] = this.r() * this.life[i]!; }
  }
  private spawn(i: number) { this.x[i] = this.r() * (this.flow.w + 160) - 40; this.y[i] = this.r() * this.flow.h; this.age[i] = 0; this.life[i] = 50 + this.r() * 90; }

  draw(ctx: CanvasRenderingContext2D, color: string) {
    const { flow, steps, stride } = this, v: [number, number] = [0, 0];
    ctx.clearRect(0, 0, flow.w, flow.h);
    ctx.strokeStyle = color; ctx.lineCap = "round";
    // three strengths of line, by how far through its life each one is; each drawn thin, then its middle heavier
    const thin = [new Path2D(), new Path2D(), new Path2D()], mid = [new Path2D(), new Path2D(), new Path2D()];
    for (let i = 0; i < this.count; i++) {
      flow.at(this.x[i]!, this.y[i]!, v);
      this.x[i]! += v[0] * 2.2; this.y[i]! += v[1] * 2.2;
      if (++this.age[i]! > this.life[i]! || this.x[i]! < -60 || this.y[i]! < -20 || this.y[i]! > flow.h + 20) this.spawn(i);
      const k = this.age[i]! / this.life[i]!, strength = Math.sin(Math.PI * k), b = strength > 0.75 ? 2 : strength > 0.4 ? 1 : 0;
      let px = this.x[i]!, py = this.y[i]!;
      thin[b]!.moveTo(px, py);
      for (let s = 1; s <= steps; s++) {
        flow.at(px, py, v);
        const d = Math.hypot(v[0], v[1]) || 1;
        px += (v[0] / d) * stride + (this.r() - 0.5) * 0.5; py += (v[1] / d) * stride + (this.r() - 0.5) * 0.5;
        thin[b]!.lineTo(px, py);
        if (s === 6) mid[b]!.moveTo(px, py); else if (s > 6 && s <= steps - 6) mid[b]!.lineTo(px, py);
      }
    }
    for (let b = 0; b < 3; b++) {
      ctx.globalAlpha = 0.07 + b * 0.05; ctx.lineWidth = 0.45; ctx.stroke(thin[b]!);
      ctx.globalAlpha = 0.08 + b * 0.06; ctx.lineWidth = 0.85; ctx.stroke(mid[b]!);
    }
    ctx.globalAlpha = 1;
  }
}

/** The sheet: cream paper with a grain, and the plate mark around the drawing. Drawn once. */
export function paper(ctx: CanvasRenderingContext2D, w: number, h: number, plate: { x: number; y: number; w: number; h: number }, ink: string, ground = "#EFE9DC") {
  const r = rng(404);
  ctx.fillStyle = ground; ctx.fillRect(0, 0, w, h);
  for (let i = 0, n = (w * h) / 16; i < n; i++) { ctx.fillStyle = r() < 0.5 ? "#000000" : "#ffffff"; ctx.globalAlpha = 0.015 + r() * 0.04; ctx.fillRect(r() * w, r() * h, 1, 1); }
  ctx.strokeStyle = ink; ctx.lineWidth = 0.6;
  for (let i = 0, n = (w * h) / 2600; i < n; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 4 + r() * 14; ctx.globalAlpha = 0.02 + r() * 0.03; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 4, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 4, x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
  // the plate mark: two ruled lines, as on a printed plate
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.75; ctx.lineWidth = 1; ctx.strokeRect(plate.x - 0.5, plate.y - 0.5, plate.w + 1, plate.h + 1);
  ctx.globalAlpha = 0.4; ctx.lineWidth = 0.5; ctx.strokeRect(plate.x - 6.5, plate.y - 6.5, plate.w + 13, plate.h + 13);
  ctx.globalAlpha = 1;
}
