/**
 * Birds on wires. A thousand of them sit along the wires; when something comes near, they lift off
 * together, wheel, and come back. A few do not lift: they beat their wings and stay on the wire.
 * How many is given from outside; which ones is drawn by lot.
 */
import { drawLines, rng, type Line, type Pt } from "./fish";

/** A small bird in line. pose 0: sitting. 1, 2, 3: flying, wings up, level, down. Its feet (sitting) or its middle (flying) at 0, 0; it faces left. */
export function birdLines(pose: number, size: number, seed: number, boil: number): Line[] {
  const r = rng(seed * 311 + 7), jit = rng(seed * 17 + boil * 613 + 3), s = size, out: Line[] = [];
  const pen = (pts: Pt[], w: number, a: number) => { const p1 = jit() * 6.3, p2 = jit() * 6.3; out.push({ pts: pts.map(([x, y], i) => [x + Math.sin(p1 + i * 1.4) * 0.22, y + Math.sin(p2 + i) * 0.22] as Pt), w, a }); };
  const plump = 0.9 + r() * 0.25;
  if (pose === 0) {
    const by = -s * 0.5;
    pen([[-s * 0.2, by - s * 0.34], [-s * 0.34, by - s * 0.1], [-s * 0.3, by + s * 0.2 * plump], [-s * 0.05, by + s * 0.36 * plump], [s * 0.22, by + s * 0.26], [s * 0.42, by + s * 0.05]], 0.9, 0.95); // breast and belly
    pen([[-s * 0.2, by - s * 0.34], [-s * 0.05, by - s * 0.46], [s * 0.1, by - s * 0.36], [s * 0.2, by - s * 0.1], [s * 0.42, by + s * 0.05], [s * 0.66, by + s * 0.3]], 0.9, 0.95); // head, back, tail
    pen([[s * 0.42, by + s * 0.05], [s * 0.6, by + s * 0.34]], 0.6, 0.7);
    pen([[-s * 0.24, by - s * 0.3], [-s * 0.42, by - s * 0.26], [-s * 0.24, by - s * 0.22]], 0.6, 0.9); // beak
    pen([[-s * 0.12, by - s * 0.32], [-s * 0.1, by - s * 0.31]], 0.9, 1); // eye
    for (let k = 0; k < 4; k++) pen([[s * (0.02 + k * 0.07), by - s * 0.12 + k * s * 0.02], [s * (0.12 + k * 0.07), by + s * 0.12 + k * s * 0.02]], 0.45, 0.6); // the folded wing, hatched
    for (let k = 0; k < 3; k++) pen([[-s * (0.2 - k * 0.08), by + s * 0.12], [-s * (0.14 - k * 0.08), by + s * 0.26]], 0.4, 0.45); // shadow under the breast
    pen([[-s * 0.04, by + s * 0.36], [-s * 0.04, 0]], 0.5, 0.8); pen([[s * 0.08, by + s * 0.32], [s * 0.08, 0]], 0.5, 0.8); // legs
    return out;
  }
  const lift = pose === 1 ? -1 : pose === 2 ? -0.15 : 0.85; // where the wing tips are
  pen([[-s * 0.5, 0], [-s * 0.3, -s * 0.1], [0, -s * 0.12], [s * 0.3, -s * 0.05], [s * 0.6, s * 0.02]], 0.9, 0.95);
  pen([[-s * 0.5, 0], [-s * 0.28, s * 0.08], [0, s * 0.12 * plump], [s * 0.3, s * 0.06], [s * 0.6, s * 0.02]], 0.9, 0.95);
  pen([[-s * 0.5, 0], [-s * 0.66, s * 0.02]], 0.6, 0.9); pen([[-s * 0.4, -s * 0.03], [-s * 0.38, -s * 0.03]], 0.9, 1);
  pen([[s * 0.6, s * 0.02], [s * 0.82, -s * 0.06]], 0.6, 0.8); pen([[s * 0.6, s * 0.02], [s * 0.82, s * 0.1]], 0.6, 0.8);
  // the near wing and, fainter, the far one
  const tip: Pt = [s * 0.2, lift * s * 0.75];
  pen([[-s * 0.12, -s * 0.06], [-s * 0.02, lift * s * 0.42], tip], 0.9, 0.95); pen([tip, [s * 0.22, lift * s * 0.3], [s * 0.2, 0]], 0.7, 0.85);
  for (let k = 1; k <= 3; k++) pen([[-s * 0.1 + k * s * 0.08, lift * s * 0.08], [-s * 0.02 + k * s * 0.07, lift * s * (0.36 + k * 0.08)]], 0.4, 0.55);
  pen([[-s * 0.05, -s * 0.08], [s * 0.1, lift * s * 0.5 - s * 0.12], [s * 0.34, lift * s * 0.66 - s * 0.1]], 0.5, 0.45);
  return out;
}

export interface BirdStamps { sheet: HTMLCanvasElement; cell: number; scale: number }
const MANY = 4, BOILS = 2;
export function birdStamps(size: number, color: string, scale: number): BirdStamps {
  const cell = Math.ceil(size * 2.2 * scale), sheet = document.createElement("canvas");
  sheet.width = cell * 4 * BOILS; sheet.height = cell * MANY;
  const ctx = sheet.getContext("2d")!;
  for (let m = 0; m < MANY; m++) for (let b = 0; b < BOILS; b++) for (let pose = 0; pose < 4; pose++) {
    ctx.setTransform(scale, 0, 0, scale, (b * 4 + pose) * cell + cell / 2, m * cell + cell * (pose === 0 ? 0.8 : 0.5));
    drawLines(ctx, birdLines(pose, size, m, b), color);
  }
  return { sheet, cell, scale };
}

interface Bird { px: number; py: number; x: number; y: number; vx: number; vy: number; state: "sit" | "fly" | "home"; stuck: boolean; air: number; beat: number; many: number; flutter: number }

export class Birds {
  birds: Bird[] = [];
  private wires: { y: number; sag: number }[] = [];
  private r = rng(38);
  constructor(private w: number, private h: number, count: number, stuck: number, readonly size: number) {
    const lines = 8, per = Math.ceil(count / lines);
    for (let i = 0; i < lines; i++) this.wires.push({ y: h * (0.2 + (0.68 * i) / (lines - 1)), sag: h * (0.02 + this.r() * 0.025) });
    for (let i = 0; i < count; i++) {
      const wire = this.wires[i % lines]!, k = Math.floor(i / lines), x = ((k + 0.5 + (this.r() - 0.5) * 0.5) / per) * w, y = this.wireY(wire, x);
      this.birds.push({ px: x, py: y, x, y, vx: 0, vy: 0, state: "sit", stuck: false, air: 0, beat: this.r() * 6, many: Math.floor(this.r() * MANY), flutter: 0 });
    }
    // the ones that cannot lift: drawn by lot, away from the edges and from each other
    const picked: Bird[] = [];
    for (let tries = 0; picked.length < stuck && tries < 20000; tries++) { const b = this.birds[Math.floor(this.r() * count)]!; if (!b.stuck && b.px > w * 0.12 && b.px < w * 0.88 && picked.every((q) => Math.hypot(q.px - b.px, q.py - b.py) > Math.min(w, h) * 0.22)) { b.stuck = true; picked.push(b); } }
  }
  private wireY(wire: { y: number; sag: number }, x: number) { const t = x / this.w; return wire.y + wire.sag * 4 * t * (1 - t); }
  /** the wires, as lines for the pen */
  wireLines(): Line[] { return this.wires.map((wire) => ({ pts: Array.from({ length: 41 }, (_, i) => [(i / 40) * this.w, this.wireY(wire, (i / 40) * this.w) + 0.5] as Pt), w: 0.8, a: 0.6 })); }

  step(dt: number, time: number, hand: { x: number; y: number; on: boolean }) {
    const { w, h } = this, cx = w * (0.5 + 0.28 * Math.sin(time * 0.31)), cy = h * (0.38 + 0.2 * Math.sin(time * 0.43 + 1));
    for (const b of this.birds) {
      const near = hand.on ? Math.hypot(b.px - hand.x, b.py - this.size * 0.5 - hand.y) : 1e9;
      if (b.stuck) { b.flutter = near < 150 ? Math.min(1, b.flutter + 0.08 * dt) : Math.max(0, b.flutter - 0.03 * dt); b.beat += 0.5 * dt; continue; }
      if (b.state === "sit") {
        if (near < 130) { b.state = "fly"; b.air = 130 + this.r() * 150; const a = Math.atan2(b.py - hand.y, b.px - hand.x); b.vx = Math.cos(a) * 4 + (this.r() - 0.5) * 2; b.vy = -3.5 - this.r() * 2.5; }
        continue;
      }
      b.beat += 0.42 * dt; b.air -= dt;
      if (b.state === "fly") {
        // the flock wheels around a point that wanders, and keeps off the hand
        const dx = cx - b.x, dy = cy - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx += ((dx / d) * 0.07 - (dy / d) * 0.11) * dt; b.vy += ((dy / d) * 0.07 + (dx / d) * 0.11) * dt;
        if (hand.on) { const hx = b.x - hand.x, hy = b.y - hand.y, hd = Math.hypot(hx, hy) || 1; if (hd < 150) { b.vx += (hx / hd) * 0.5 * dt; b.vy += (hy / hd) * 0.5 * dt; b.air = Math.max(b.air, 60); } }
        if (b.air <= 0 && near > 150) b.state = "home";
      } else {
        const dx = b.px - b.x, dy = b.py - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx += (dx / d) * 0.32 * dt; b.vy += (dy / d) * 0.32 * dt;
        if (near < 110) { b.state = "fly"; b.air = 110; }
        else if (d < 7) { b.state = "sit"; b.x = b.px; b.y = b.py; b.vx = b.vy = 0; continue; }
      }
      const sp = Math.hypot(b.vx, b.vy) || 1, want = Math.min(7.5, Math.max(3.2, sp)) * (b.state === "home" ? Math.min(1, 0.35 + Math.hypot(b.px - b.x, b.py - b.y) / 120) : 1);
      b.vx = (b.vx / sp) * want; b.vy = (b.vy / sp) * want; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < 8) b.vy += 0.6; if (b.y > h - 8) b.vy -= 0.6; if (b.x < 8) b.vx += 0.6; if (b.x > w - 8) b.vx -= 0.6;
    }
  }

  draw(ctx: CanvasRenderingContext2D, scale: number, plain: BirdStamps, marked: BirdStamps, boil: number) {
    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i]!, s = b.stuck ? marked : plain, c = s.cell, bo = (boil + i) % BOILS;
      if (b.state === "sit") {
        const pose = b.stuck && b.flutter > 0.2 ? (Math.floor(b.beat) % 2 ? 1 : 0) : 0; // the ones that cannot lift beat their wings where they sit
        ctx.setTransform(1, 0, 0, 1, Math.round(b.px * scale), Math.round(b.py * scale));
        ctx.drawImage(s.sheet, (bo * 4 + pose) * c, b.many * c, c, c, -c / 2, pose === 0 ? -c * 0.8 : -c * 0.72, c, c);
      } else {
        const pose = 1 + (Math.floor(b.beat) % 3), flip = b.vx > 0 ? -1 : 1, tilt = Math.max(-0.6, Math.min(0.6, Math.atan2(b.vy, Math.abs(b.vx)))) * -flip, co = Math.cos(tilt), si = Math.sin(tilt);
        ctx.setTransform(co * flip, si * flip, -si, co, b.x * scale, b.y * scale);
        ctx.drawImage(s.sheet, (bo * 4 + pose) * c, b.many * c, c, c, -c / 2, -c / 2, c, c);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  /** a sitting bird under a point (the ones in the air pass too quickly to be read) */
  anyNear(x: number, y: number, reach: number) { return this.birds.some((b) => b.state === "sit" && Math.hypot(b.px - x, b.py - this.size * 0.5 - y) < reach); }
  stuckNear(x: number, y: number, reach: number) { for (const b of this.birds) if (b.stuck && Math.hypot(b.px - x, b.py - this.size * 0.5 - y) < reach) return b; return null; }
  /** where the ones that cannot lift are sitting */
  stuck() { return this.birds.filter((b) => b.stuck).map((b) => ({ x: b.px, y: b.py - this.size * 0.6 })); }
}
