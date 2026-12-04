/**
 * A person as an engraving, seen from the side, walking or running: nothing is filled. A head, a
 * hatched back, two legs and two arms that open and close with the stride. Every line is drawn the
 * way a dip pen draws it: thin at both ends, and never quite straight.
 *
 * (The file is still called fish.ts: the piece began as a school of fish, and the way the crowd
 * moves is still the way a school moves. Only what is drawn changed, to people.)
 */
export type Pt = [x: number, y: number];
export interface Line { pts: Pt[]; w: number; a: number }

export interface Kind {
  /** how broad the body is, against the usual */
  build: number;
  /** long hair is drawn behind the head */
  hair: boolean;
}
export const KINDS: Kind[] = [{ build: 1, hair: false }, { build: 0.88, hair: true }, { build: 1.14, hair: false }];

export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/**
 * The lines of one person in a box `len` long whose left edge is x = 0 and whose middle is y = 0:
 * they stand in the middle of it, facing left. `bend` is where they are in their stride (radians),
 * `seed` the individual, `boil` the redraw: the same person with the pen's wobble landing differently.
 */
export function fishLines(kind: Kind, len: number, seed: number, bend: number, boil: number): Line[] {
  return runnerLines(len * 0.5, 0, len * 0.66, Math.cos(bend), kind, seed, boil, 1);
}

/**
 * A person from the side, facing left, their middle at (cx, cy), `h` tall. `open` runs from -1 to 1:
 * how far the legs and arms are apart, and which is forward. `haste` 0 is someone standing straight,
 * 1 someone leaning into a run. `sack` puts a load on their back.
 */
export function runnerLines(cx: number, cy: number, h: number, open: number, kind: Kind, seed: number, boil: number, haste: number, sack = false): Line[] {
  const r = rng(seed * 7919 + 13), jit = rng(seed * 131 + boil * 977 + 5), out: Line[] = [];
  const pen = (pts: Pt[], w: number, a: number) => { const p1 = jit() * 6.3, p2 = jit() * 6.3, amp = Math.min(0.45, h * 0.012); out.push({ pts: pts.map(([x, y], i) => [x + Math.sin(p1 + i * 1.4) * amp, y + Math.sin(p2 + i) * amp] as Pt), w, a }); };
  const build = kind.build * (0.94 + r() * 0.12), lean = -h * (0.1 * haste + (sack ? 0.07 : 0)), W = Math.max(0.75, h * 0.03), o = open * (0.35 + 0.65 * haste);
  const P = (x: number, y: number): Pt => [cx + x + lean * (1 - y), cy + (y - 0.5) * h]; // y from 0 (crown) to 1 (sole)
  const hr = h * 0.085, head = P(0, 0.09);
  pen(Array.from({ length: 10 }, (_, i) => { const a = (i / 9) * 6.5; return [head[0] + Math.cos(a) * hr, head[1] + Math.sin(a) * hr * 1.1] as Pt; }), W, 0.95);
  if (kind.hair) pen([[head[0] + hr * 0.3, head[1] - hr], [head[0] + hr * 1.25, head[1] + hr * 0.4], [head[0] + hr * 0.9, head[1] + hr * 1.7]], W * 0.7, 0.7);
  pen([P(-h * 0.02, 0.19), P(-h * 0.085 * build, 0.3), P(-h * 0.07 * build, 0.52), P(-h * 0.03, 0.56)], W, 0.95); // chest
  pen([P(h * 0.02, 0.19), P(h * 0.075 * build, 0.3), P(h * 0.065 * build, 0.5), P(h * 0.03, 0.56)], W, 0.95); // back
  for (let k = 0; k < 3; k++) pen([P(h * 0.012, 0.26 + k * 0.08), P(h * 0.06 * build, 0.3 + k * 0.08)], 0.4, 0.5); // the back, hatched
  pen([P(-h * 0.01, 0.56), P(-h * 0.14 * o, 0.77), P(-h * 0.21 * o - h * 0.02, 0.99)], W * 0.95, 0.9); pen([P(h * 0.02, 0.56), P(h * 0.13 * o, 0.76), P(h * 0.23 * o + h * 0.03, 0.99 - Math.max(0, o) * 0.07 * haste)], W * 0.95, 0.9); // legs
  pen([P(-h * 0.06 * build, 0.3), P(h * 0.1 * o - h * 0.05, 0.43), P(h * 0.15 * o - h * 0.09, 0.5 - 0.12 * haste)], W * 0.75, 0.8); // the near arm
  if (!sack) pen([P(h * 0.06 * build, 0.3), P(-h * 0.1 * o + h * 0.07, 0.44), P(-h * 0.14 * o + h * 0.1, 0.54)], W * 0.75, 0.8);
  else { // the load: a sack on the back, larger than the one who carries it, and the arm that holds it
    const c = P(h * 0.3, 0.37), rad = h * 0.27; // behind the shoulders, so the head still shows
    pen(Array.from({ length: 13 }, (_, i) => [c[0] + Math.cos((i / 12) * 6.4) * rad * (0.92 + jit() * 0.14), c[1] + Math.sin((i / 12) * 6.4) * rad * (0.86 + jit() * 0.14)] as Pt), W * 1.2, 1);
    for (let k = -3; k <= 3; k++) { const x = c[0] + (k / 3.7) * rad, hh = Math.sqrt(Math.max(0, rad * rad - (x - c[0]) * (x - c[0]))) * 0.82; pen([[x - rad * 0.1, c[1] - hh], [x + rad * 0.1, c[1] + hh]], 0.45, 0.6); }
    pen([P(h * 0.05 * build, 0.28), P(h * 0.12, 0.2), c], W * 0.75, 0.8);
  }
  return out;
}

/** Draw lines with a dip pen: the whole stroke thin, and its middle once more, heavier. */
export function drawLines(ctx: CanvasRenderingContext2D, lines: Line[], color: string, alpha = 1) {
  ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const { pts, w, a } of lines) {
    const n = pts.length;
    ctx.globalAlpha = a * alpha * 0.8; ctx.lineWidth = w * 0.6;
    ctx.beginPath(); ctx.moveTo(pts[0]![0], pts[0]![1]); for (let i = 1; i < n; i++) ctx.lineTo(pts[i]![0], pts[i]![1]); ctx.stroke();
    if (n < 4) continue;
    const i0 = Math.max(1, Math.round(n * 0.18)), i1 = Math.min(n - 2, Math.round(n * 0.82));
    ctx.globalAlpha = a * alpha; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(pts[i0]![0], pts[i0]![1]); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(pts[i]![0], pts[i]![1]); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/**
 * The stamps the school is drawn with. Hatching a thousand fish every frame is too much for a
 * projector laptop, so each fish is engraved once per size, kind, individual, tail position and
 * redraw, and copied from there.
 */
export const SIZES = [38, 54, 76], MANY = 3, BOILS = 3, BENDS = 6;
export interface Stamps { sheet: HTMLCanvasElement; cw: number; ch: number; cols: number; ox: number; scale: number }

export function stamps(size: number, color: string, scale: number): Stamps {
  const cw = Math.ceil((size * 1.06 + 8) * scale), ch = Math.ceil((size * 0.72 + 8) * scale), cols = BOILS * BENDS, rows = KINDS.length * MANY;
  const sheet = document.createElement("canvas");
  sheet.width = cw * cols; sheet.height = ch * rows;
  const ctx = sheet.getContext("2d")!;
  for (let k = 0; k < KINDS.length; k++) for (let m = 0; m < MANY; m++) for (let b = 0; b < BOILS; b++) for (let p = 0; p < BENDS; p++) {
    const cx = (b * BENDS + p) * cw, cy = (k * MANY + m) * ch;
    ctx.setTransform(scale, 0, 0, scale, cx + 4 * scale, cy + ch / 2);
    drawLines(ctx, fishLines(KINDS[k]!, size, k * 100 + m, (p / BENDS) * Math.PI * 2, b), color);
  }
  return { sheet, cw, ch, cols, ox: 4 * scale, scale };
}

/** which cell of a sheet: kind, individual, redraw, tail position */
export const cell = (s: Stamps, kind: number, many: number, boil: number, bend: number) => [((boil % BOILS) * BENDS + (bend % BENDS)) * s.cw, (kind * MANY + (many % MANY)) * s.ch] as const;
