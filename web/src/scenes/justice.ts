import { clamp, span } from "../engine/math";
import type { Scene } from "../engine/scene";

/**
 * 05 — Three years of US Justice Department announcements as a seismograph. One vertical line
 * per release; a sentenced case rises with the length of the prison term.
 */
export function createJusticeScene(): Scene {
  const FULL_HEIGHT_MONTHS = 480; // 40 years or life reach the top
  let shown = 0;

  return {
    id: "justice",
    duration: 18,
    enabled: (d) => d.cases.length > 0,
    enter() { shown = 0; },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { p }) {
      ctx.fillStyle = palette.css("void");
      ctx.fillRect(0, 0, width, height);
      const cases = data.cases;
      const t0 = Date.parse(cases[0]!.date), t1 = Math.max(t0 + 1, Date.parse(cases[cases.length - 1]!.date));
      const left = 40, right = 40, base = height * 0.78, top = 80, usable = width - left - right;
      const head = span(p, 0, 0.82), headTime = t0 + (t1 - t0) * head;

      let count = 0;
      for (const c of cases) {
        const when = Date.parse(c.date);
        if (when > headTime) break;
        count++;
        const x = Math.floor(left + ((when - t0) / (t1 - t0)) * usable);
        const months = c.sentence?.life ? FULL_HEIGHT_MONTHS : c.stage === "sentenced" ? c.sentence?.months ?? 6 : 0;
        const h = months ? (Math.min(months, FULL_HEIGHT_MONTHS) / FULL_HEIGHT_MONTHS) * (base - top) : c.stage === "convicted" ? 26 : c.stage === "pleaded" ? 16 : 10;
        ctx.fillStyle = c.stage === "sentenced" ? palette.css("alert", c.sentence?.life ? 1 : 0.85) : c.stage === "convicted" ? palette.css("signal") : palette.css("muted");
        ctx.fillRect(x, base - h, 1, h);
        if (c.minorVictims) ctx.fillRect(x, base + 6, 1, 6);
      }

      // sound: a click per release, a hit that grows with the sentence
      if (count < shown) shown = count; // rewound
      for (let i = shown; i < count; i++) {
        const c = cases[i]!;
        const months = c.sentence?.life ? FULL_HEIGHT_MONTHS : c.stage === "sentenced" ? c.sentence?.months ?? 0 : 0;
        if (months >= 180) audio.impact(clamp(months / FULL_HEIGHT_MONTHS, 0.4, 1));
        else audio.click(0.25 + months / 400);
      }
      shown = count;
      audio.sub(0.35, 38);

      const headX = Math.floor(left + head * usable);
      ctx.fillStyle = palette.css("signal");
      ctx.fillRect(headX, top - 30, 1, base - top + 60);
      ctx.fillStyle = palette.css("line");
      ctx.fillRect(left, base, usable, 1);

      const current = cases[count - 1];
      if (current) {
        ctx.font = palette.mono(11);
        ctx.fillStyle = palette.css("signal");
        const label = `${current.date}  ${current.title}`.slice(0, 120);
        const w = ctx.measureText(label).width;
        ctx.fillText(label, clamp(headX - w / 2, 20, Math.max(20, width - w - 20)), base + 38);
      }
      readout(dict.hud.justice({ count, total: cases.length, date: new Date(headTime).toISOString().slice(0, 10), stage: current?.stage ?? null }));
    },

    explain: ({ data, dict }) => dict.scenes.justice(data),
  };
}
