/**
 * A person, drawn with care: not a stick figure but a body with an outline, the way an engraver
 * draws one. A head in profile with hair, a neck, a torso with a chest line and a back line and
 * hatching down the back where it is in shadow, arms and legs with two edges each, hands, feet.
 * Every line wavers a little and no two people come out the same.
 *
 * Everything is measured from the feet: (x, footY) is where they stand, `h` is how tall they are,
 * and they face left.
 */
import { rng, type Line, type Pt } from "./fish";

export interface Pose {
  /** where they are in their step: -1 to 1 */
  stride: number;
  /** how far the upper body leans forward, in radians */
  lean: number;
  /** a child: a larger head and shorter legs for their height */
  child?: boolean;
  /** a load carried on the back and shoulders: its radius in pixels (the same load, whoever carries it) */
  sack?: number;
}

export function figure(x: number, footY: number, h: number, pose: Pose, seed: number, boil: number): Line[] {
  const r = rng(seed * 7919 + 13), jit = rng(seed * 131 + boil * 977 + 5), out: Line[] = [];
  const amp = Math.min(0.7, h * 0.006), W = Math.max(0.8, Math.min(2, h * 0.011));
  const pen = (pts: Pt[], w: number, a: number) => { const p1 = jit() * 6.3, p2 = jit() * 6.3; out.push({ pts: pts.map(([px, py], i) => [x + px + Math.sin(p1 + i * 1.4) * amp, footY + py + Math.sin(p2 + i) * amp] as Pt), w, a }); };
  const child = Boolean(pose.child), build = 0.92 + r() * 0.2, s = Math.max(-1, Math.min(1, pose.stride));
  // the frame: hip, then the legs below it and the trunk leaning above it
  const hipY = -h * (child ? 0.43 : 0.48), hip: Pt = [0, hipY], thigh = -hipY * 0.5, shin = -hipY * 0.5;
  const turn = (p: Pt, a: number): Pt => [p[0] * Math.cos(a) + p[1] * Math.sin(a), -p[0] * Math.sin(a) + p[1] * Math.cos(a)]; // forward is to the left
  const up = (len: number, a: number): Pt => { const v = turn([0, -len], pose.lean + a); return [hip[0] + v[0], hip[1] + v[1]]; };
  const trunk = h * (child ? 0.33 : 0.32), shoulder = up(trunk, 0), neck = up(trunk + h * 0.035, 0), headR = h * (child ? 0.085 : 0.066), head = up(trunk + h * 0.05 + headR, 0.06);
  const leg = (a: number, bend: number) => { const knee: Pt = [hip[0] - Math.sin(a) * thigh, hip[1] + Math.cos(a) * thigh], b = a - bend; return [knee, [knee[0] - Math.sin(b) * shin, Math.min(-h * 0.02, knee[1] + Math.cos(b) * shin)] as Pt] as const; };
  const [kneeF, ankleF] = leg(s * 0.5, s > 0 ? 0.1 : 0.5 * -s), [kneeB, ankleB] = leg(-s * 0.5, s > 0 ? 0.55 * s : 0.1);
  /** a limb: two edges from a to b, wider at a than at b, each bowed a little */
  const limb = (a: Pt, b: Pt, wa: number, wb: number, alpha = 0.95) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    for (const side of [-1, 1]) pen([[a[0] + nx * wa * side, a[1] + ny * wa * side], [(a[0] + b[0]) / 2 + nx * (wa + wb) * 0.56 * side, (a[1] + b[1]) / 2 + ny * (wa + wb) * 0.56 * side], [b[0] + nx * wb * side, b[1] + ny * wb * side]], W, alpha);
  };
  const foot = (ankle: Pt) => pen([[ankle[0] + h * 0.022, ankle[1]], [ankle[0] + h * 0.02, -1], [ankle[0] - h * 0.075, -1], [ankle[0] - h * 0.07, -h * 0.022], [ankle[0] - h * 0.02, ankle[1] + h * 0.004]], W, 0.95);
  // the far leg and the far arm first, fainter: they are behind the body
  limb(hip, kneeB, h * 0.05 * build, h * 0.038, 0.7); limb(kneeB, ankleB, h * 0.036, h * 0.024, 0.7); foot(ankleB);
  const sack = pose.sack ?? 0, sackAt: Pt = [shoulder[0] + sack * 0.92, shoulder[1] + sack * 0.02]; // on the back, behind the head
  const arm = (a: number, bend: number, alpha: number) => { const v = turn([0, h * 0.17], pose.lean + a), elbow: Pt = [shoulder[0] + v[0], shoulder[1] + v[1]], f = turn([0, h * 0.16], pose.lean + a + bend), hand: Pt = [elbow[0] + f[0], elbow[1] + f[1]]; limb(shoulder, elbow, h * 0.034 * build, h * 0.028, alpha); limb(elbow, hand, h * 0.027, h * 0.02, alpha); pen(Array.from({ length: 7 }, (_, i) => [hand[0] + Math.cos(i * 1.05) * h * 0.02, hand[1] + Math.sin(i * 1.05) * h * 0.022] as Pt), W * 0.8, alpha); };
  if (!sack) arm(s * 0.45, 0.35, 0.7);
  // the trunk: a chest line, a back line, the shoulder, the waist, and the back hatched where it is in shadow
  const across = (base: Pt, front: number, back: number): [Pt, Pt] => { const f = turn([-front, 0], pose.lean), b = turn([back, 0], pose.lean); return [[base[0] + f[0], base[1] + f[1]], [base[0] + b[0], base[1] + b[1]]]; };
  const [sf, sb] = across(shoulder, h * 0.05 * build, h * 0.062 * build), [wf, wb] = across(up(trunk * 0.38, 0), h * 0.052 * build, h * 0.05 * build), [hf, hb] = across(hip, h * 0.05 * build, h * 0.062 * build), [cf, cb] = across(up(trunk * 0.72, 0), h * 0.066 * build, h * 0.07 * build);
  pen([sf, cf, wf, hf], W * 1.1, 1); pen([sb, cb, wb, hb], W * 1.1, 1); pen([sf, [shoulder[0], shoulder[1] - h * 0.012], sb], W, 0.95); pen([wf, wb], W * 0.7, 0.6); pen([hf, [hip[0], hip[1] + h * 0.012], hb], W * 0.8, 0.8);
  for (let k = 0; k < 7; k++) { const t = 0.08 + k * 0.125, a: Pt = [sb[0] + (hb[0] - sb[0]) * t, sb[1] + (hb[1] - sb[1]) * t], m: Pt = [shoulder[0] + (hip[0] - shoulder[0]) * (t + 0.06), shoulder[1] + (hip[1] - shoulder[1]) * (t + 0.06)]; pen([a, [a[0] + (m[0] - a[0]) * 0.8, a[1] + (m[1] - a[1]) * 0.8 + h * 0.012]], 0.5, 0.5); }
  // the near leg, over the trunk's hem
  limb(hip, kneeF, h * 0.052 * build, h * 0.04); limb(kneeF, ankleF, h * 0.038, h * 0.025); foot(ankleF);
  pen([[kneeF[0] + h * 0.012, kneeF[1] - h * 0.02], [kneeF[0] + h * 0.03, kneeF[1] + h * 0.03]], 0.5, 0.45);
  // neck and head: a profile, with the brow, nose and chin on the left and hair over the crown and down the back
  pen([[neck[0] - h * 0.02, neck[1] + h * 0.012], [head[0] - headR * 0.3, head[1] + headR * 0.85]], W * 0.8, 0.9); pen([[neck[0] + h * 0.024, neck[1] + h * 0.012], [head[0] + headR * 0.45, head[1] + headR * 0.8]], W * 0.8, 0.9);
  pen([[head[0] + headR * 0.5, head[1] + headR * 0.85], [head[0] + headR, head[1] + headR * 0.2], [head[0] + headR * 0.85, head[1] - headR * 0.7], [head[0], head[1] - headR * 1.08], [head[0] - headR * 0.75, head[1] - headR * 0.75], [head[0] - headR * 0.95, head[1] - headR * 0.1], [head[0] - headR * 1.18, head[1] + headR * 0.2], [head[0] - headR * 0.9, head[1] + headR * 0.36], [head[0] - headR * 0.82, head[1] + headR * 0.72], [head[0] - headR * 0.35, head[1] + headR * 0.98]], W, 1);
  for (let k = 0; k < 5; k++) { const a = -0.3 - k * 0.42; pen([[head[0] + Math.cos(a) * headR * 1.02, head[1] + Math.sin(a) * headR * 1.04], [head[0] + Math.cos(a - 0.25) * headR * 0.55, head[1] + Math.sin(a - 0.25) * headR * 0.6]], 0.55, 0.6); }
  pen([[head[0] - headR * 0.5, head[1] - headR * 0.08], [head[0] - headR * 0.36, head[1] - headR * 0.05]], W * 0.8, 0.9); // the eye
  if (sack) {
    // the load on the back: a full sack, its mouth tied, held with both arms
    pen(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.45; return [sackAt[0] + Math.cos(a) * sack * (0.96 + jit() * 0.1), sackAt[1] + Math.sin(a) * sack * (0.84 + jit() * 0.1)] as Pt; }), W * 1.3, 1);
    for (let k = -3; k <= 3; k++) { const px = sackAt[0] + (k / 3.8) * sack, hh = Math.sqrt(Math.max(0, sack * sack - (px - sackAt[0]) * (px - sackAt[0]))) * 0.78; pen([[px - sack * 0.1, sackAt[1] - hh], [px + sack * 0.02, sackAt[1]], [px + sack * 0.12, sackAt[1] + hh]], 0.5, 0.5); }
    pen([[sackAt[0] - sack * 0.9, sackAt[1] - sack * 0.3], [sackAt[0] - sack * 1.12, sackAt[1] - sack * 0.55], [sackAt[0] - sack * 0.86, sackAt[1] - sack * 0.62]], W * 0.9, 0.9);
    const grip: Pt = [sackAt[0] - sack * 0.85, sackAt[1] - sack * 0.25], elbow: Pt = [shoulder[0] - h * 0.07, shoulder[1] + h * 0.1];
    limb(shoulder, elbow, h * 0.034 * build, h * 0.028); limb(elbow, grip, h * 0.027, h * 0.02);
  } else arm(-s * 0.45, 0.35, 0.95);
  return out;
}
