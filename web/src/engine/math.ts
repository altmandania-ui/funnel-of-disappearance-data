export const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Progress of `p` through the window [from, to], clamped to 0..1. */
export const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from), 0, 1);
/** Small deterministic PRNG so layouts stay the same between frames and reloads. */
export function seeded(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
