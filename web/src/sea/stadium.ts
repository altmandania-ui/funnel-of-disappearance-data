/**
 * The second way of seeing: a stadium at night, from above. Every seat is one person, and the
 * stadium is full. It lies in the dark; the mouse is a lamp, and whoever it passes over is lit.
 * A few are lit all the time, in colour: the ones the state found.
 * What is exact is the number of seats, of people standing, and of people found. The plan is a sketch.
 */
import { rng } from "./fish";
import { plan, type Plan } from "./plan";

export class Stadium {
  private P: Plan; private dim: HTMLCanvasElement; private lit: HTMLCanvasElement; private found: HTMLCanvasElement;
  private k: number; private cx: number; private cy: number;
  /** the ones who were found: where each is, and which group they belong to (the index into the groups given) */
  readonly chosen: { x: number; y: number; group: number }[] = [];
  /** `seats` people sitting, `standing` more in the aisles; `groups` are the sizes of the groups of people found, each drawn with its own kind of ring */
  constructor(private w: number, private h: number, seats: number, standing: number, groups: number[], ink: string, mark: string, scale: number) {
    const marked = groups.reduce((a, b) => a + b, 0);
    const P = (this.P = plan(seats)), r = rng(1991);
    this.k = Math.min(w / (P.halfW * 2.04), h / (P.halfH * 2.04)); this.cx = w / 2; this.cy = h / 2;
    const k = this.k, layer = () => { const c = document.createElement("canvas"); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale); const g = c.getContext("2d")!; g.setTransform(k * scale, 0, 0, k * scale, this.cx * scale, this.cy * scale); g.lineCap = "round"; g.lineJoin = "round"; return [c, g] as const; };
    const people = new Path2D(), one = (x: number, y: number, tilt: number) => { people.moveTo(x - tilt * 0.56, y - 0.28); people.lineTo(x + tilt * 0.56, y + 0.28); };
    for (let i = 0; i < P.count; i++) one(P.seats[i * 2]!, P.seats[i * 2 + 1]!, (r() - 0.5) * 0.5);
    const spots = P.aisles.length / 2, n = Math.min(standing, spots);
    for (let q = 0; q < n; q++) { const a = Math.floor(((q + 0.5) * spots) / n); one(P.aisles[a * 2]!, P.aisles[a * 2 + 1]!, (r() - 0.5) * 0.9); }
    const walls = (g: CanvasRenderingContext2D, a: number) => {
      const rr = (v: [number, number, number]) => { g.beginPath(); g.roundRect(-v[0], -v[1], v[0] * 2, v[1] * 2, v[2]); g.stroke(); };
      g.strokeStyle = ink; g.globalAlpha = a; g.lineWidth = 1.3 / k; rr(P.outer); g.lineWidth = 0.9 / k; rr(P.inner);
      g.globalAlpha = a * 0.55; g.lineWidth = 0.8 / k; g.strokeRect(-P.pitchW / 2, -P.pitchH / 2, P.pitchW, P.pitchH);
      g.beginPath(); g.moveTo(0, -P.pitchH / 2); g.lineTo(0, P.pitchH / 2); g.moveTo(9.15, 0); g.arc(0, 0, 9.15, 0, 6.3); g.stroke();
    };
    let g: CanvasRenderingContext2D;
    [this.dim, g] = layer(); walls(g, 0.75); g.globalAlpha = 0.17; g.lineWidth = Math.max(0.2, 0.9 / k); g.stroke(people);
    [this.lit, g] = layer(); walls(g, 1); g.globalAlpha = 1; g.lineWidth = Math.max(0.24, 1.25 / k); g.stroke(people);
    // the ones who were found: drawn by lot over the whole stadium. Which seats is a drawing; how many is the figure.
    const order = Array.from({ length: P.count }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
    [this.found, g] = layer(); g.strokeStyle = mark;
    // each group has its own ring, so they can be told apart before the card says who they are: one ring, a broken ring, a double ring
    const marks = new Path2D(), rings = [new Path2D(), new Path2D(), new Path2D()];
    let group = 0, left = groups[0] ?? 0;
    for (const i of order.slice(0, Math.min(P.count, marked))) {
      while (left <= 0 && group < groups.length - 1) left = groups[++group]!;
      left--;
      const x = P.seats[i * 2]!, y = P.seats[i * 2 + 1]!, ring = rings[group % 3]!;
      marks.moveTo(x, y - 0.4); marks.lineTo(x, y + 0.4); ring.moveTo(x + 2, y); ring.arc(x, y, 2, 0, 6.3);
      if (group % 3 === 2) { ring.moveTo(x + 2.8, y); ring.arc(x, y, 2.8, 0, 6.3); }
      this.chosen.push({ x: this.cx + x * k, y: this.cy + y * k, group });
    }
    g.globalAlpha = 1; g.lineWidth = Math.max(0.4, 2.2 / k); g.stroke(marks);
    g.globalAlpha = 0.9; g.lineWidth = Math.max(0.16, 1.1 / k); g.stroke(rings[0]!); g.stroke(rings[2]!);
    g.setLineDash([0.9, 0.75]); g.stroke(rings[1]!); g.setLineDash([]);
  }
  /** is this point over the stands? */
  inStands(x: number, y: number) { const X = Math.abs(x - this.cx) / this.k, Y = Math.abs(y - this.cy) / this.k, P = this.P; return X < P.outer[0] && Y < P.outer[1] && !(X < P.inner[0] && Y < P.inner[1]); }
  /** a point on the stands, for a note to point at: `side` -1 is the left stand, 1 the right */
  stands(side: number) { return { x: this.cx + side * ((this.P.inner[0] + this.P.outer[0]) / 2) * this.k, y: this.cy - this.P.inner[1] * 0.3 * this.k }; }
  /** where the pitch is: the one empty place, for words */
  pitch() { return { x: this.cx - (this.P.pitchW / 2) * this.k, y: this.cy - (this.P.pitchH / 2) * this.k, w: this.P.pitchW * this.k, h: this.P.pitchH * this.k }; }
  draw(ctx: CanvasRenderingContext2D, scale: number, hand: { x: number; y: number; on: boolean }, lamp: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(this.dim, 0, 0);
    if (hand.on) { ctx.save(); ctx.beginPath(); ctx.arc(hand.x * scale, hand.y * scale, lamp * scale, 0, 6.3); ctx.clip(); ctx.clearRect(0, 0, this.lit.width, this.lit.height); ctx.drawImage(this.lit, 0, 0); ctx.restore(); }
    ctx.drawImage(this.found, 0, 0);
  }
}
