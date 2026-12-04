/**
 * A stadium seen from above, as a plan: a pitch, and rows of seats around it, one mark per seat.
 * It is a schematic, not a survey of the real building: what is exact is the number of seats.
 * Everything is in metres, the centre of the pitch at (0, 0).
 */
export interface Plan {
  /** x, y of every seat */
  seats: Float32Array; count: number;
  /** x, y of the places in the aisles where a person can stand, from the pitch outward */
  aisles: Float32Array;
  /** half the width and half the height of the whole stadium, and of the pitch */
  halfW: number; halfH: number; pitchW: number; pitchH: number;
  /** the inner and outer edge of the stands: half-sizes of a rounded rectangle and its corner radius */
  inner: [a: number, b: number, r: number]; outer: [a: number, b: number, r: number];
}

const SEAT = 0.5, ROW = 0.82, AISLE_EVERY = 11.5, AISLE_HALF = 0.62, WALKWAY_AFTER = 15, WALKWAY = 2.6;

export function plan(target: number): Plan {
  const pitchW = 105, pitchH = 68, a0 = pitchW / 2 + 9, b0 = pitchH / 2 + 8, r0 = 12, straightX = a0 - r0, straightY = b0 - r0;
  const seats: number[] = [], aisles: number[] = [];
  /** is a place along a straight an aisle? */
  const inAisle = (t: number) => Math.abs(((t % AISLE_EVERY) + AISLE_EVERY) % AISLE_EVERY - AISLE_EVERY / 2) < AISLE_HALF;
  let d = 0, row = 0;
  while (seats.length / 2 < target) {
    const before = seats.length;
    const a = a0 + d, b = b0 + d, r = r0 + d;
    // the two long sides and the two short ones
    for (let x = -straightX + SEAT / 2; x < straightX; x += SEAT) { if (inAisle(x)) { if (Math.abs((((x % AISLE_EVERY) + AISLE_EVERY) % AISLE_EVERY) - AISLE_EVERY / 2) < SEAT / 2) aisles.push(x, -b, x, b); continue; } seats.push(x, -b, x, b); }
    for (let y = -straightY + SEAT / 2; y < straightY; y += SEAT) { if (inAisle(y)) { if (Math.abs((((y % AISLE_EVERY) + AISLE_EVERY) % AISLE_EVERY) - AISLE_EVERY / 2) < SEAT / 2) aisles.push(-a, y, a, y); continue; } seats.push(-a, y, a, y); }
    // the four corners: an aisle where each meets a side, and one down its middle
    const n = Math.floor(((Math.PI / 2) * r) / SEAT), gap = AISLE_HALF / r;
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) / n) * (Math.PI / 2), mid = Math.abs(t - Math.PI / 4) < gap, edge = t < gap * 1.6 || t > Math.PI / 2 - gap * 1.6;
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
        const x = sx * (straightX + Math.cos(t) * r), y = sy * (straightY + Math.sin(t) * r);
        if (mid || edge) { if (Math.abs(t - Math.PI / 4) < 0.5 / r || k === 0) aisles.push(x, y); } else seats.push(x, y);
      }
    }
    // the last row is cut to the exact number: seats are left out evenly along it
    const over = seats.length / 2 - target;
    if (over > 0) { const made = (seats.length - before) / 2, keep: number[] = []; for (let i = 0; i < made; i++) if (Math.floor(((i + 1) * over) / made) === Math.floor((i * over) / made)) keep.push(seats[before + i * 2]!, seats[before + i * 2 + 1]!); seats.length = before; seats.push(...keep); }
    row++; d += ROW;
    if (row === WALKWAY_AFTER) { for (let x = -straightX; x < straightX; x += 1) aisles.push(x, -(b0 + d + WALKWAY / 2), x, b0 + d + WALKWAY / 2); for (let y = -straightY; y < straightY; y += 1) aisles.push(-(a0 + d + WALKWAY / 2), y, a0 + d + WALKWAY / 2, y); d += WALKWAY; } // the walkway between the lower and the upper tier
  }
  return { seats: new Float32Array(seats), count: seats.length / 2, aisles: new Float32Array(aisles), halfW: a0 + d + 2, halfH: b0 + d + 2, pitchW, pitchH, inner: [a0 - 1.2, b0 - 1.2, r0 - 1.2], outer: [a0 + d + 1.2, b0 + d + 1.2, r0 + d + 1.2] };
}
