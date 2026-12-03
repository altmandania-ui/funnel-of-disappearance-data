/**
 * Brush and ink, drawn here: no image files. A drawing is a list of brush strokes; a stroke is a
 * path the brush follows with a pressure at each point, so it swells and thins like a loaded brush.
 * Washes are diluted ink laid under the strokes. One filter roughens the edges and lets the paper
 * show through where the brush ran dry.
 */
type Pt = readonly [x: number, y: number, width: number];
type Mark = { s: Pt[]; o?: number } | { wash: (readonly [number, number])[]; o: number } | { ring: readonly [cx: number, cy: number, r: number, width: number]; o?: number };

function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const f = (n: number) => n.toFixed(1);

/** Catmull-Rom through the points (position and pressure together), `per` samples per span. */
function follow(pts: Pt[], per: number): Pt[] {
  if (pts.length < 3) per = Math.max(per, 6);
  const at = (i: number) => pts[Math.min(pts.length - 1, Math.max(0, i))]!;
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const h = (j: 0 | 1 | 2) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
      out.push([h(0), h(1), Math.max(0.3, h(2))]);
    }
  }
  out.push(pts.at(-1)!);
  return out;
}

/** One brush stroke as a closed outline: both edges wander a little, the way bristles do. */
function stroke(pts: Pt[], r: () => number): string {
  const line = follow(pts, 7), left: string[] = [], right: string[] = [];
  for (let i = 0; i < line.length; i++) {
    const [x, y, w] = line[i]!, p = line[Math.max(0, i - 1)]!, n = line[Math.min(line.length - 1, i + 1)]!;
    const dx = n[0] - p[0], dy = n[1] - p[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const a = (w / 2) * (0.82 + r() * 0.36), b = (w / 2) * (0.82 + r() * 0.36);
    left.push(`${f(x + nx * a)} ${f(y + ny * a)}`);
    right.push(`${f(x - nx * b)} ${f(y - ny * b)}`);
  }
  return `M${left.join("L")}L${right.reverse().join("L")}Z`;
}

/** A closed, soft shape through the points: for washes. */
function blob(pts: (readonly [number, number])[], r: () => number): string {
  const p = pts.map(([x, y]) => [x + (r() - 0.5) * 3, y + (r() - 0.5) * 3] as const), n = p.length;
  const mid = (i: number) => [(p[i % n]![0] + p[(i + 1) % n]![0]) / 2, (p[i % n]![1] + p[(i + 1) % n]![1]) / 2] as const;
  let d = `M${f(mid(0)[0])} ${f(mid(0)[1])}`;
  for (let i = 1; i <= n; i++) d += `Q${f(p[i % n]![0])} ${f(p[i % n]![1])} ${f(mid(i)[0])} ${f(mid(i)[1])}`;
  return `${d}Z`;
}

/** A brush circle that overlaps itself where it closes: wheels. */
function ring([cx, cy, rad, w]: readonly [number, number, number, number], r: () => number): string {
  const start = r() * Math.PI * 2, pts: Pt[] = [];
  for (let i = 0; i <= 13; i++) {
    const a = start + (i / 12) * Math.PI * 2, k = 1 + (r() - 0.5) * 0.06;
    pts.push([cx + Math.cos(a) * rad * k, cy + Math.sin(a) * rad * k, w * (i === 0 ? 0.5 : i > 11 ? 0.45 : 0.75 + r() * 0.6)]);
  }
  return stroke(pts, r);
}

/** The ink filter: put once in the page. Edges wander; grain cuts paper-coloured gaps into the ink. */
export const INK_FILTERS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="ink" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="3" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="wet"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.5 0.07" numOctaves="2" seed="11" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -11 3.5" result="dry"/>
    <feComposite in="wet" in2="dry" operator="out"/>
  </filter>
  <filter id="wash" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="7" result="w"/><feGaussianBlur in="w" stdDeviation="0.35"/>
  </filter></svg>`;

/** how hard the brush is pressed in the large drawings, against the widths written in them */
const PRESSURE = 0.72;

function render(marks: Mark[], seed: number): string {
  const r = random(seed);
  let washes = "", ink = "", i = 0;
  for (const m of marks) {
    if ("wash" in m) washes += `<path d="${blob(m.wash, r)}" opacity="${(m.o * 0.6).toFixed(2)}"/>`;
    else if ("ring" in m) ink += `<path d="${ring(m.ring, r)}"${m.o ? ` opacity="${m.o}"` : ""} style="--i:${i++}"/>`;
    else ink += `<path d="${stroke(m.s.map(([x, y, w]) => [x, y, w * PRESSURE] as const), r)}"${m.o ? ` opacity="${m.o}"` : ""} style="--i:${i++}"/>`;
  }
  return `<g filter="url(#wash)">${washes}</g><g filter="url(#ink)">${ink}</g>`;
}

// ---- the drawings. Coordinates are brush positions; the third number is the pressure (stroke width).
const GROUND = (x0: number, x1: number, y: number): Mark => ({ s: [[x0, y, 0.6], [(x0 + x1) / 2, y + 1.5, 2.6], [x1, y - 0.5, 0.6]], o: 0.45 });

const CARE: Mark[] = [
  // the wheelchair and the person in it
  { wash: [[84, 86], [112, 84], [114, 128], [78, 132], [70, 150], [62, 150], [72, 122]], o: 0.2 },
  { ring: [106, 148, 27, 4.2] }, { ring: [106, 148, 4, 3] }, { ring: [64, 168, 7, 2.6] },
  { s: [[106, 148, 1], [86, 132, 1.3]], o: 0.7 }, { s: [[106, 148, 1], [128, 136, 1.3]], o: 0.7 }, { s: [[106, 148, 1], [112, 172, 1.3]], o: 0.7 }, { s: [[106, 148, 1], [90, 168, 1.2]], o: 0.7 }, { s: [[106, 148, 1], [108, 123, 1.2]], o: 0.7 },
  { s: [[124, 84, 2.5], [121, 108, 4], [118, 138, 3]] }, { s: [[120, 130, 3], [98, 131, 4], [78, 132, 3]] }, { s: [[78, 132, 3], [70, 152, 3.4], [58, 157, 2]] },
  { s: [[98, 66, 3], [99, 73, 15], [97, 80, 4]] }, { s: [[92, 64, 2], [100, 60, 5], [107, 66, 2]], o: 0.55 },
  { s: [[101, 84, 6], [105, 104, 21], [102, 126, 15]] }, { s: [[102, 124, 12], [86, 125, 10], [76, 128, 7]] }, { s: [[77, 128, 7], [72, 146, 5.5], [64, 155, 3]] }, { s: [[98, 94, 5], [89, 110, 4.5], [80, 118, 3]] },
  // the caregiver, walking and leaning into the push
  { wash: [[156, 56], [176, 54], [182, 106], [158, 110]], o: 0.22 },
  { s: [[166, 30, 3], [165, 38, 17], [166, 46, 4]] }, { s: [[172, 28, 2], [178, 27, 8], [181, 31, 2]] },
  { s: [[167, 50, 6], [164, 70, 23], [168, 94, 19], [170, 106, 9]] },
  { s: [[161, 60, 7], [144, 76, 6.5], [125, 86, 4]] }, { s: [[166, 64, 6], [150, 82, 5], [127, 90, 3.4]], o: 0.8 },
  { s: [[165, 102, 12], [152, 136, 9], [141, 168, 6]] }, { s: [[172, 102, 12], [184, 136, 9], [196, 166, 6]] },
  { s: [[142, 168, 6], [130, 172, 4]] }, { s: [[196, 166, 6], [186, 173, 4]] },
  GROUND(36, 214, 178),
];

const BUILD: Mark[] = [
  { wash: [[96, 44], [108, 20], [134, 16], [152, 32], [146, 58], [118, 66], [98, 58]], o: 0.32 },
  { s: [[94, 46, 3], [106, 24, 6], [130, 18, 6.5], [150, 32, 5], [146, 56, 6], [120, 65, 5], [97, 57, 4]] }, { s: [[148, 30, 2], [158, 22, 4], [161, 28, 1.5]] }, { s: [[112, 30, 1.5], [128, 44, 3.5], [138, 54, 1.5]], o: 0.5 },
  { wash: [[72, 56], [96, 52], [102, 108], [78, 112]], o: 0.2 },
  { s: [[78, 34, 3], [77, 42, 16], [78, 50, 4]] }, { s: [[64, 36, 3], [70, 25, 7.5], [84, 24, 7.5], [91, 35, 3]] }, { s: [[59, 38, 2], [76, 37, 3.4], [94, 36, 2]] },
  { s: [[82, 52, 7], [84, 74, 24], [88, 98, 20], [90, 108, 10]] },
  { s: [[80, 58, 7], [92, 50, 6.5], [102, 42, 4.5]] }, { s: [[86, 62, 6], [76, 84, 5.5], [71, 102, 4]] },
  { s: [[86, 105, 13], [73, 138, 10], [62, 168, 7]] }, { s: [[93, 105, 13], [101, 140, 10], [113, 168, 7]] },
  { s: [[63, 169, 8], [50, 174, 5]] }, { s: [[113, 169, 8], [100, 175, 5]] },
  GROUND(34, 140, 180),
];

const FARM: Mark[] = [
  { wash: [[78, 52], [136, 60], [142, 80], [84, 76]], o: 0.22 },
  { s: [[130, 72, 13], [126, 106, 10.5], [122, 140, 8]] }, { s: [[139, 72, 13], [143, 107, 10.5], [147, 140, 8]] }, { s: [[122, 141, 8], [110, 146, 5]] }, { s: [[147, 141, 8], [135, 147, 5]] },
  { s: [[134, 68, 10], [112, 58, 24], [88, 62, 20], [77, 69, 8]] },
  { s: [[68, 70, 3], [66, 77, 14], [67, 84, 4]] },
  { wash: [[66, 54], [92, 80], [42, 84]], o: 0.3 }, { s: [[42, 84, 2], [54, 68, 4.5], [67, 55, 3]] }, { s: [[67, 55, 3], [80, 68, 4.5], [93, 80, 2]] }, { s: [[40, 85, 1.5], [66, 84, 3], [95, 81, 1.5]] },
  { s: [[84, 72, 6.5], [78, 98, 5.5], [70, 119, 3.4]] }, { s: [[93, 72, 6.5], [97, 100, 5.5], [101, 121, 3.4]] },
  { wash: [[50, 124], [112, 124], [110, 148], [52, 148]], o: 0.16 },
  { s: [[46, 124, 2], [80, 123, 4], [114, 124, 2]] }, { s: [[49, 147, 2], [80, 149, 4], [112, 147, 2]] }, { s: [[49, 124, 3], [51, 147, 3]] }, { s: [[111, 124, 3], [110, 147, 3]] }, { s: [[52, 135, 1.5], [80, 136, 2.6], [109, 135, 1.5]], o: 0.7 },
  { s: [[60, 122, 1], [55, 110, 5], [50, 103, 1]] }, { s: [[70, 122, 1], [72, 108, 5], [78, 101, 1]] }, { s: [[88, 122, 1], [84, 111, 4.5], [86, 104, 1]] },
  { s: [[26, 148, 1], [22, 134, 5], [16, 128, 1]] }, { s: [[30, 148, 1], [36, 134, 5], [42, 130, 1]] }, { s: [[166, 148, 1], [162, 136, 4.5], [156, 130, 1]] }, { s: [[170, 148, 1], [176, 136, 4.5], [182, 132, 1]] },
  GROUND(8, 192, 152),
];

const SUITCASE: Mark[] = [
  { wash: [[30, 60], [128, 54], [132, 150], [34, 156]], o: 0.24 }, { wash: [[30, 110], [128, 100], [132, 150], [34, 156]], o: 0.16 },
  { s: [[28, 62, 4], [78, 56, 7], [130, 54, 4]] }, { s: [[129, 54, 5], [132, 102, 7], [132, 151, 4]] }, { s: [[133, 150, 4], [84, 155, 7.5], [33, 157, 4]] }, { s: [[33, 157, 5], [30, 108, 7], [29, 61, 4]] },
  { s: [[62, 57, 4], [63, 40, 6.5], [80, 32, 6.5], [97, 37, 6.5], [99, 54, 4]] },
  { s: [[56, 58, 2.5], [58, 106, 4], [59, 154, 2.5]], o: 0.75 }, { s: [[104, 55, 2.5], [106, 104, 4], [107, 152, 2.5]], o: 0.75 },
  { s: [[40, 132, 1.5], [70, 108, 5], [96, 80, 1.5]], o: 0.28 }, { s: [[72, 140, 1.5], [98, 116, 5], [122, 92, 1.5]], o: 0.24 },
  { s: [[31, 62, 9], [36, 66, 9]] }, { s: [[126, 57, 9], [129, 62, 9]] }, { s: [[36, 151, 9], [40, 153, 9]] }, { s: [[127, 146, 9], [130, 149, 9]] },
  { s: [[94, 40, 1], [103, 56, 1.6], [109, 70, 1]] },
  GROUND(18, 150, 162),
];

const CHAIR: Mark[] = [
  { wash: [[24, 108], [196, 108], [192, 160], [28, 160]], o: 0.2 }, { wash: [[24, 108], [196, 108], [194, 128], [26, 128]], o: 0.14 },
  { s: [[84, 100, 5], [82, 64, 5.5], [80, 34, 4.5]] }, { s: [[136, 100, 5], [138, 64, 5.5], [140, 34, 4.5]] },
  { s: [[75, 37, 4], [110, 24, 9], [145, 37, 4]] }, { s: [[79, 25, 2], [80, 29, 8], [80, 33, 2]] }, { s: [[141, 25, 2], [140, 29, 8], [140, 33, 2]] },
  { s: [[94, 38, 2], [93, 68, 3.6], [94, 98, 2]] }, { s: [[105, 34, 2], [105, 66, 3.6], [105, 98, 2]] }, { s: [[116, 34, 2], [116, 66, 3.6], [116, 98, 2]] }, { s: [[127, 38, 2], [128, 68, 3.6], [127, 98, 2]] },
  { s: [[12, 105, 3], [110, 100, 8], [208, 105, 3]] }, { s: [[24, 108, 4], [25, 136, 5], [27, 162, 2]] }, { s: [[196, 108, 4], [195, 136, 5], [193, 162, 2]] },
  { s: [[66, 116, 1.5], [67, 138, 2.6], [66, 158, 1]], o: 0.5 }, { s: [[154, 116, 1.5], [153, 138, 2.6], [154, 158, 1]], o: 0.5 },
  { s: [[158, 91, 8], [176, 89, 8]] }, { s: [[167, 91, 2], [180, 95, 3], [194, 98, 2]] },
];

const BAG: Mark[] = [
  { wash: [[40, 132], [46, 78], [72, 48], [104, 46], [128, 78], [134, 130], [88, 142]], o: 0.24 }, { wash: [[60, 128], [62, 98], [84, 88], [110, 96], [112, 128]], o: 0.18 },
  { wash: [[10, 146], [90, 138], [160, 144], [90, 156]], o: 0.14 },
  { s: [[39, 132, 4], [44, 82, 6.5], [70, 49, 7.5], [104, 46, 7.5], [127, 78, 6.5], [133, 129, 5]] }, { s: [[36, 132, 4], [86, 142, 7], [136, 130, 4]] },
  { s: [[76, 48, 3], [78, 34, 5.5], [92, 32, 5.5], [96, 46, 3]] },
  { s: [[60, 130, 3], [62, 99, 4.5], [84, 88, 4.5], [110, 96, 4.5], [112, 129, 3]] }, { s: [[52, 84, 1.5], [86, 67, 3], [122, 83, 1.5]] },
  { s: [[41, 118, 4], [23, 137, 5.5], [10, 150, 3]] }, { s: [[12, 151, 3], [22, 154, 2.6], [34, 152, 1.5]] }, { s: [[132, 112, 3], [146, 128, 4.5], [152, 146, 2]] },
  { s: [[84, 106, 1], [86, 112, 4.2], [88, 106, 1]], o: 0.7 },
];

const PAINTINGS = {
  care: { marks: CARE, box: "22 14 204 172" }, build: { marks: BUILD, box: "26 8 144 180" }, farm: { marks: FARM, box: "2 44 196 116" },
  suitcase: { marks: SUITCASE, box: "10 22 150 148" }, chair: { marks: CHAIR, box: "4 14 212 156" }, bag: { marks: BAG, box: "2 22 166 140" },
};
export type Painting = keyof typeof PAINTINGS;

export function painting(name: Painting, alt: string): string {
  const p = PAINTINGS[name];
  return `<svg class="t-art t-art--${name}" viewBox="${p.box}" role="img" aria-label="${alt.replace(/"/g, "&quot;")}">${render(p.marks, name.length * 977 + name.charCodeAt(0))}</svg>`;
}

/** One small standing person in four brush movements, as one path. No two come out the same. */
function figure(x: number, y: number, r: () => number, k = 1): string {
  const j = (v: number, by: number) => v + (r() - 0.5) * 2 * by, lean = (r() - 0.5) * 5, tall = 0.9 + r() * 0.2, wide = 0.85 + r() * 0.35;
  const P = (px: number, py: number, w: number): Pt => [x + (px + lean * (1 - py / 90)) * k, y + (90 - (90 - py) * tall) * k, w * k];
  return stroke([P(j(20, 1), 6, 2.5), P(j(20, 1), 11, 10 * wide), P(j(20, 1), 16, 3)], r)
    + stroke([P(20, 20, 3.5), P(j(19, 1.5), 34, 15 * wide), P(j(21, 1.5), 50, 12.5 * wide), P(20, 57, 6)], r)
    + stroke([P(17, 54, 5.5), P(j(16, 1.5), 70, 4.5), P(j(14.5, 2), 87, 2.4)], r)
    + stroke([P(23, 54, 5.5), P(j(24, 1.5), 70, 4.5), P(j(25.5, 2), 87, 2.4)], r);
}

/**
 * `count` people in rows of `cols`, `marked` of them in full ink and the rest in thin ink.
 * Which ones are marked is a fixed shuffle: it changes nothing about the number.
 */
export function crowd(count: number, marked: number, cols: number, alt: string, cls = ""): string {
  const r = random(404 + count * 7 + cols), order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [order[i], order[k]] = [order[k]!, order[i]!]; }
  const on = new Set(order.slice(0, marked)), cw = 34, ch = 98, rows = Math.ceil(count / cols);
  let full = "", thin = "", k = 0;
  for (let i = 0; i < count; i++) {
    const d = figure((cols - 1 - (i % cols)) * cw - 3, Math.floor(i / cols) * ch + 4, r); // filled from the right, as Hebrew is read
    if (on.has(i)) full += `<path d="${d}" style="--i:${k++}"/>`; else thin += d;
  }
  return `<svg class="t-crowd ${cls}" viewBox="0 0 ${cols * cw} ${rows * ch}" role="img" aria-label="${alt.replace(/"/g, "&quot;")}"><g filter="url(#ink)">${thin ? `<path class="t-crowd__thin" d="${thin}" opacity="0.14"/>` : ""}<g class="t-crowd__full">${full}</g></g></svg>`;
}

/** One brushed person as a path, in a box 40 wide and 94 tall scaled by `k`, its top left corner at x, y. */
export const person = (seed: number, x = 0, y = 0, k = 1) => figure(x, y, random(seed * 2654435761 + 7), k);

/** A short, loaded brush stroke from one point to another: marks, bars, banknotes. */
export const dash = (x0: number, y0: number, x1: number, y1: number, w: number, seed: number) =>
  stroke([[x0, y0, w * 0.5], [(x0 + x1) / 2, (y0 + y1) / 2, w], [x1, y1, w * 0.55]], random(seed * 40503 + 3));
