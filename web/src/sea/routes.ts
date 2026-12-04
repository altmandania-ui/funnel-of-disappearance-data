/**
 * Routes: where identified victims came from and where they were exploited. The countries people
 * came from stand on one side of the plate, the countries they were held in on the other, and a
 * path joins every pair between which people were moved. People walk the paths, more of them where
 * more went, so the plate is a crowd on the move. The mouse on a country colours its own people.
 */
import { BENDS, cell, rng, type Stamps } from "./fish";

export interface Flow { from: string; to: string; count: number }
interface Node { iso: string; x: number; y: number; count: number; name: string }

export class Routes {
  readonly from: Node[] = []; readonly to: Node[] = [];
  private walkers: { flow: number; t: number; speed: number }[] = [];
  /** `each`: how many people one travelling mark stands for. `flip`: Hebrew reads right to left, so the journey does too. */
  constructor(private w: number, private h: number, private flows: Flow[], origins: { iso3: string; count: number }[], dests: { iso3: string; count: number }[], name: (iso: string) => string, readonly each: number, private flip: boolean) {
    const r = rng(92), side = (list: { iso3: string; count: number }[], x: number, out: Node[]) => list.forEach((c, i) => out.push({ iso: c.iso3, x, y: h * (0.07 + (0.88 * (i + 0.5)) / list.length), count: c.count, name: name(c.iso3) }));
    side(origins, flip ? w * 0.86 : w * 0.14, this.from); side(dests, flip ? w * 0.14 : w * 0.86, this.to);
    flows.forEach((f, i) => { for (let k = 0, n = Math.max(1, Math.round(f.count / each)); k < n; k++) this.walkers.push({ flow: i, t: r(), speed: 0.0007 + r() * 0.0007 }); });
  }
  private ends(f: Flow) { const a = this.from.find((n) => n.iso === f.from), b = this.to.find((n) => n.iso === f.to); return a && b ? ([a, b] as const) : null; }
  private at(a: Node, b: Node, t: number) { const m = this.w / 2, u = 1 - t; return { x: u * u * u * a.x + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y }; }
  /** the country under a point, if any */
  near(x: number, y: number): { node: Node; origin: boolean } | null {
    let best: { node: Node; origin: boolean } | null = null, bd = 46;
    for (const [list, origin] of [[this.from, true], [this.to, false]] as const) for (const n of list) { const d = Math.hypot((n.x - x) * 0.35, n.y - y); if (Math.abs(n.x - x) < this.w * 0.14 && d < bd) { bd = d; best = { node: n, origin }; } }
    return best;
  }
  /** the largest partners of a country: where its people went, or where the people held in it came from */
  partners(iso: string, origin: boolean) { return this.flows.filter((f) => (origin ? f.from : f.to) === iso).sort((a, b) => b.count - a.count).map((f) => ({ iso: origin ? f.to : f.from, count: f.count })); }
  step(dt: number) { for (const w of this.walkers) { w.t += w.speed * dt; if (w.t > 1) w.t -= 1; } }
  draw(ctx: CanvasRenderingContext2D, scale: number, ink: string, mark: string, lit: { node: Node; origin: boolean } | null, font: string, plainStamps: Stamps, hotStamps: Stamps, boil: number) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.lineCap = "round";
    const on = (f: Flow) => !lit || (lit.origin ? f.from : f.to) === lit.node.iso, most = Math.max(...this.flows.map((f) => f.count));
    this.flows.forEach((f) => {
      const e = this.ends(f); if (!e) return; const [a, b] = e, m = this.w / 2, hot = Boolean(lit) && on(f);
      ctx.strokeStyle = hot ? mark : ink; ctx.globalAlpha = lit ? (hot ? 0.55 : 0.04) : 0.1; ctx.lineWidth = 0.5 + 2.4 * Math.sqrt(f.count / most);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.bezierCurveTo(m, a.y, m, b.y, b.x, b.y); ctx.stroke();
    });
    // the walkers: each a small drawn person, facing the way they are taken; the ones of the country under the mouse in colour, the rest dimmed
    const turn = this.flip ? 1 : -1;
    this.walkers.forEach((wk, i) => {
      const f = this.flows[wk.flow]!, e = this.ends(f); if (!e) return;
      const mine = Boolean(lit) && on(f), st = mine ? hotStamps : plainStamps, p = this.at(e[0], e[1], wk.t), [sx, sy] = cell(st, i % 3, i % 3, boil + i, Math.floor(wk.t * 90) % BENDS);
      ctx.setTransform(turn, 0, 0, 1, Math.round(p.x * scale), Math.round((p.y + ((i * 37) % 17) - 8) * scale));
      ctx.globalAlpha = lit ? (mine ? 1 : 0.14) : 0.8;
      ctx.drawImage(st.sheet, sx, sy, st.cw, st.ch, -st.cw / 2, -st.ch / 2, st.cw, st.ch);
    });
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    // the names of the countries, at the two ends
    ctx.font = font; ctx.textBaseline = "middle";
    for (const [list, origin] of [[this.from, true], [this.to, false]] as const) for (const n of list) {
      const mine = lit && lit.node === n && lit.origin === origin, outer = (origin ? 1 : -1) * (this.flip ? 1 : -1);
      ctx.fillStyle = mine ? mark : ink; ctx.globalAlpha = lit && !mine ? 0.45 : 0.95; ctx.textAlign = outer > 0 ? "left" : "right"; ctx.direction = "ltr";
      ctx.fillText(n.name, n.x + outer * 12, n.y);
      ctx.globalAlpha = lit && !mine ? 0.3 : 0.8; ctx.strokeStyle = mine ? mark : ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.x, n.y, 3 + 5 * Math.sqrt(n.count / list[0]!.count), 0, 6.3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
