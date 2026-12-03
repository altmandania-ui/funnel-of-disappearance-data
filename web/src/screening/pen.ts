/**
 * The pen circle: the only decorative mark in the card system, and it only ever marks a selection.
 * One path, a little more than one turn, wobbling and drifting so the start and the end do not meet.
 */
function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/** `pencil`: the grey pre-selected default. `draw`: animate the stroke as if it is being drawn now. */
export function penCircle(seed: number, { pencil = false, draw = false } = {}): string {
  const r = random(seed * 7919 + 13);
  const turns = 1.12 + r() * 0.08;
  const start = -Math.PI * (0.55 + r() * 0.2);
  const drift = 0.02 + r() * 0.03;
  const phase = r() * Math.PI * 2;
  const steps = 44;
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = start + t * turns * Math.PI * 2;
    const k = 1 - drift * t + Math.sin(a * 2 + phase) * 0.025;
    pts.push([50 + Math.cos(a) * 46 * k, 50 + Math.sin(a) * 42 * k]);
  }
  // smooth the points with quadratic curves through their midpoints
  let d = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i]!;
    const [nx, ny] = pts[i + 1]!;
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const tilt = -(3 + r() * 3);
  const width = pencil ? 1.4 : 1.7 + r() * 0.5;
  return `<svg class="k-pen${pencil ? " k-pen--pencil" : ""}${draw ? " k-pen--draw" : ""}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="transform: rotate(${tilt.toFixed(1)}deg)"><path d="${d}" fill="none" stroke-width="${width.toFixed(2)}" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}

/**
 * Animate the circles marked `draw` under `root`. The svg is stretched to fit its text and the
 * stroke keeps its width, so the browser measures the dashes on screen, not in the path's own
 * units: the real on-screen length has to be measured here for the line to draw to the end.
 */
export function drawPens(root: ParentNode) {
  for (const path of root.querySelectorAll<SVGPathElement>(".k-pen--draw path")) {
    const box = path.ownerSVGElement!.getBoundingClientRect();
    const total = path.getTotalLength();
    const [sx, sy] = [box.width / 100, box.height / 100];
    let screen = 0;
    let prev = path.getPointAtLength(0);
    for (let i = 1; i <= 60; i++) {
      const pt = path.getPointAtLength((total * i) / 60);
      screen += Math.hypot((pt.x - prev.x) * sx, (pt.y - prev.y) * sy);
      prev = pt;
    }
    const k = Math.max(screen, total) * 1.1; // in pixels: longer than the line, so one dash covers it
    path.style.strokeDasharray = String(k);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
    path.animate([{ strokeDashoffset: k }, { strokeDashoffset: 0 }], { duration: 500, easing: "cubic-bezier(0.3, 0.6, 0.3, 1)" });
  }
}
