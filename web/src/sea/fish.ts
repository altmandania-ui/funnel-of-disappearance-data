/**
 * A fish as an engraving: nothing is filled. A contour, a lateral line, fin rays, scale arcs and
 * hatching that follows the body, denser on the underside. Every line is drawn the way a dip pen
 * draws it: thin at both ends, and never quite straight.
 *
 * The same function gives the lines to draw (for the stamps the school is made of) and the lines
 * as points (for the moment a fish comes apart into words).
 */
export type Pt = [x: number, y: number];
export interface Line { pts: Pt[]; w: number; a: number }

export interface Kind {
  /** half-height of the back and of the belly, as a share of the length */
  back: number; belly: number;
  /** where the body is deepest (0 nose, 1 tail root) */
  deep: number;
  /** how far the tail fin opens */
  fork: number;
  dorsal: [from: number, to: number, height: number];
  finlets: boolean; stripes: boolean; scales: boolean;
}
export const KINDS: Kind[] = [
  { back: 0.082, belly: 0.1, deep: 0.36, fork: 0.125, dorsal: [0.4, 0.54, 0.085], finlets: false, stripes: false, scales: true }, // sardine
  { back: 0.088, belly: 0.092, deep: 0.33, fork: 0.15, dorsal: [0.3, 0.42, 0.075], finlets: true, stripes: true, scales: false }, // mackerel
  { back: 0.09, belly: 0.135, deep: 0.4, fork: 0.135, dorsal: [0.44, 0.58, 0.095], finlets: false, stripes: false, scales: true }, // herring
];

/** the body ends here and the tail fin begins, as a share of the length */
const ROOT = 0.84;

export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/**
 * The lines of one fish, `len` long, nose at x = 0 and swimming to the left of its tail, spine on y = 0.
 * `bend` is where the tail is in its beat (radians), `seed` the individual, `boil` the redraw:
 * the same fish with the pen's wobble landing differently.
 */
export function fishLines(kind: Kind, len: number, seed: number, bend: number, boil: number): Line[] {
  const r = rng(seed * 7919 + 13), jit = rng(seed * 131 + boil * 977 + 5), out: Line[] = [];
  const L = len, detail = L >= 58, fine = L >= 44;
  const back = kind.back * (0.92 + r() * 0.16), belly = kind.belly * (0.92 + r() * 0.16);
  const shape = (u: number) => { const p = Math.log(0.5) / Math.log(kind.deep); return Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, u)), p)), 0.8) * 0.87 + 0.13 * Math.min(1, u * 9) * (u < 0.6 ? 1 : 1 - (u - 0.6) * 0.35); };
  const spine = (t: number) => Math.sin(bend - 2.7 * t) * Math.pow(t, 1.7) * 0.055 * L;
  const up = (u: number) => -back * L * shape(u), down = (u: number) => belly * L * shape(u);
  /** a point of the body: u along it, v from -1 (back) through 0 (spine) to 1 (belly) */
  const at = (u: number, v: number): Pt => [u * ROOT * L, spine(u * ROOT) + (v < 0 ? -v * up(u) : v * down(u))];
  /** the pen: a little wander along the stroke, so no line is ruler-straight */
  const pen = (pts: Pt[], w: number, a: number, wander = 1) => {
    const p1 = jit() * 6.3, p2 = jit() * 6.3, amp = Math.min(0.55, L * 0.006) * wander;
    out.push({ pts: pts.map(([x, y], i) => [x + Math.sin(p1 + i * 1.3) * amp, y + Math.sin(p2 + i * 0.9) * amp] as Pt), w, a });
  };
  const run = (n: number, f: (k: number) => Pt) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const W = Math.max(0.75, L * 0.013);

  // contour: back and belly, nose to tail root
  pen(run(18, (k) => at(k, -1)), W, 0.95);
  pen(run(18, (k) => at(k, 1)), W * 1.1, 0.95);

  // tail fin: two lobes, the notch between them, and its rays
  const rootY = spine(ROOT), tipY = spine(1), f = kind.fork * L, ped = back * L * 0.13;
  const tipA: Pt = [L, tipY - f], tipB: Pt = [L, tipY + f], notch: Pt = [L * 0.925, (rootY + tipY) / 2];
  const curve = (a: Pt, b: Pt, bow: number, n = 6) => run(n, (k) => { const s = Math.sin(Math.PI * k) * bow, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [a[0] + dx * k - (dy / d) * s, a[1] + dy * k + (dx / d) * s] as Pt; });
  pen(curve([ROOT * L, rootY - ped], tipA, -f * 0.16), W, 0.9);
  pen(curve([ROOT * L, rootY + ped], tipB, f * 0.16), W, 0.9);
  pen(curve(tipA, notch, f * 0.1, 4), W * 0.7, 0.8);
  pen(curve(notch, tipB, f * 0.1, 4), W * 0.7, 0.8);
  for (let i = 0, n = detail ? 9 : fine ? 6 : 4; i < n; i++) {
    const k = (i + 0.5) / n, edge: Pt = k < 0.5 ? [tipA[0] + (notch[0] - tipA[0]) * k * 2, tipA[1] + (notch[1] - tipA[1]) * k * 2] : [notch[0] + (tipB[0] - notch[0]) * (k * 2 - 1), notch[1] + (tipB[1] - notch[1]) * (k * 2 - 1)];
    pen(curve([ROOT * L * 1.005, rootY + (k - 0.5) * ped * 1.6], edge, (0.5 - k) * f * 0.12, 3), 0.5, 0.55);
  }

  // head: gill cover, eye, mouth
  pen(run(7, (k) => { const p = at(0.2 + Math.sin(Math.PI * k) * 0.035, -0.78 + k * 1.6); return p; }), W * 0.8, 0.85);
  if (fine) pen(run(5, (k) => at(0.145 + Math.sin(Math.PI * k) * 0.02, -0.35 + k * 1.05)), 0.5, 0.5);
  const eye = at(0.095, -0.34), er = Math.max(1.1, L * 0.019);
  pen(run(10, (k) => [eye[0] + Math.cos(k * 6.6) * er, eye[1] + Math.sin(k * 6.6) * er] as Pt), Math.max(0.6, W * 0.7), 0.95, 0.4);
  if (fine) pen(run(6, (k) => [eye[0] + Math.cos(k * 7) * er * 0.38, eye[1] + Math.sin(k * 7) * er * 0.38] as Pt), 0.6, 0.9, 0.2);
  pen([at(0.004, 0.2), at(0.035, 0.3), at(0.07, 0.3)], 0.55, 0.8);

  // lateral line
  pen(run(14, (k) => at(0.22 + k * 0.78, -0.16 + k * 0.1)), 0.5, 0.7);

  // fins: an outline and rays, each
  const fin = (base0: Pt, base1: Pt, tip: Pt, rays: number) => {
    pen(curve(base0, tip, -Math.hypot(tip[0] - base0[0], tip[1] - base0[1]) * 0.08, 4), W * 0.75, 0.85);
    pen(curve(tip, base1, Math.hypot(tip[0] - base1[0], tip[1] - base1[1]) * 0.16, 4), 0.55, 0.7);
    for (let i = 1; i <= rays; i++) { const k = i / (rays + 1), b: Pt = [base0[0] + (base1[0] - base0[0]) * k, base0[1] + (base1[1] - base0[1]) * k], e: Pt = [tip[0] + (base1[0] - tip[0]) * k * 0.92, tip[1] + (base1[1] - tip[1]) * k * 0.92]; pen([b, [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2], e], 0.45, 0.5); }
  };
  const [d0, d1, dh] = kind.dorsal, rays = detail ? 5 : fine ? 3 : 2;
  const dA = at(d0 / ROOT, -1), dB = at(d1 / ROOT, -1);
  fin(dA, dB, [dA[0] + (dB[0] - dA[0]) * 0.55, dA[1] - dh * L], rays);
  const aA = at(0.74, 1), aB = at(0.86, 1);
  fin(aA, aB, [aA[0] + (aB[0] - aA[0]) * 0.6, aA[1] + L * 0.05], detail ? 3 : 1);
  const pA = at(0.52, 1), pB = at(0.58, 1);
  fin(pA, pB, [pB[0] + L * 0.03, pA[1] + L * 0.045], detail ? 2 : 1);
  const cA = at(0.235, 0.3), cB = at(0.24, 0.52);
  fin(cA, cB, [cA[0] + L * 0.11, cB[1] + L * 0.035], detail ? 4 : 2);
  if (kind.finlets) for (let i = 0; i < 5; i++) for (const v of [-1, 1]) { const b = at(0.78 + i * 0.045, v); pen([b, [b[0] + L * 0.016, b[1] + v * L * 0.016], [b[0] + L * 0.024, b[1] + v * L * 0.004]], 0.55, 0.75); }

  // hatching. Each stroke is a rib of the body: it bows toward the tail, as the form does.
  const step = Math.max(1.7, L * 0.026) / (ROOT * L);
  const rib = (u: number, v0: number, v1: number, w: number, a: number) => pen(run(4, (k) => { const p = at(u + Math.sin(Math.PI * (0.15 + k * 0.7)) * 0.018, v0 + (v1 - v0) * k); return p; }), w, a, 0.7);
  for (let u = 0.25; u < 0.97; u += step) rib(u + (r() - 0.5) * step * 0.3, 0.3 + r() * 0.3, 0.96, 0.5, 0.6); // the belly, in shadow
  for (let u = 0.25 + step / 2; u < 0.95; u += step) rib(u, 0.66 + r() * 0.12, 0.97, 0.5, 0.6); // and again lower down, where it is darkest
  if (fine) for (let u = 0.24; u < 0.9; u += step * 1.5) pen([at(u, 0.74), at(u + 0.03, 0.86), at(u + 0.05, 0.97)], 0.45, 0.5, 0.6); // crossed
  if (kind.stripes) {
    // the mackerel's back: wavering bars from the ridge down to the lateral line
    for (let u = 0.24; u < 0.95; u += step * 2.1) pen(run(6, (k) => at(u + k * 0.035 + Math.sin(k * 9 + u * 40) * 0.008, -0.95 + k * 0.72)), 0.65, 0.75);
  } else {
    for (let u = 0.23; u < 0.96; u += step * 1.6) rib(u, -0.97, -0.72 + r() * 0.14, 0.45, 0.5);
  }
  if (kind.scales && detail) {
    // scale arcs on the flank, row over row, each row shifted by half a scale
    const s = Math.max(2.6, L * 0.034) / (ROOT * L);
    for (let row = 0; row < 4; row++) for (let u = 0.26 + (row % 2) * s * 0.5; u < 0.9; u += s) {
      const v = -0.58 + row * 0.2;
      pen(run(4, (k) => at(u + Math.sin(Math.PI * k) * s * 0.42, v - 0.1 + k * 0.2)), 0.45, 0.5, 0.5);
    }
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
  const cw = Math.ceil((size * 1.06 + 8) * scale), ch = Math.ceil((size * 0.46 + 8) * scale), cols = BOILS * BENDS, rows = KINDS.length * MANY;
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
