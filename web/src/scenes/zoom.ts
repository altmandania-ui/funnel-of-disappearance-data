import { clamp, easeInOut, span } from "../engine/math";
import type { Scene } from "../engine/scene";

/**
 * 04 — Nested squares, area proportional to each US figure: estimate, reported, investigated,
 * prosecuted, convicted. The camera falls through them until the last, smallest square
 * (convictions) is the only thing left on screen.
 */
export function createZoomScene(): Scene {
  let landed = false;

  return {
    id: "zoom",
    duration: 18,
    enabled: (d) => d.us.length > 1,
    enter() { landed = false; },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { p }) {
      ctx.fillStyle = palette.css("void");
      ctx.fillRect(0, 0, width, height);
      const stages = data.us, outer = stages[0]!.value, last = stages[stages.length - 1]!;
      const base = Math.min(width, height) * 0.8;
      const travel = easeInOut(span(p, 0.08, 0.8));
      // zoom until the last square is 80% of the base size
      const zoom = Math.exp(Math.log(0.8 / Math.sqrt(last.value / outer)) * travel);
      const finalSide = base * 0.8;
      // all squares share their bottom-left corner; it drifts so the last square ends up centred
      const cornerX = (width - base) / 2 + ((width - finalSide) / 2 - (width - base) / 2) * travel;
      const cornerY = (height + base) / 2 + ((height + finalSide) / 2 - (height + base) / 2) * travel;

      // measuring grid at three scales
      for (const g of [0.1, 0.01, 0.001]) {
        const step = base * g * zoom;
        if (step < 5 || step > width) continue;
        ctx.strokeStyle = palette.css("signal", clamp((step - 5) / 60, 0, 0.16));
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = cornerX; x < width; x += step) { ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, height); }
        for (let y = cornerY; y > 0; y -= step) { ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(width, Math.round(y) + 0.5); }
        ctx.stroke();
      }

      ctx.font = palette.mono(10);
      stages.forEach((s, i) => {
        const side = Math.max(1, Math.sqrt(s.value / outer) * base * zoom);
        const x = cornerX, y = cornerY - side, isLast = i === stages.length - 1;
        if (isLast) {
          ctx.fillStyle = palette.css("alert");
          ctx.fillRect(x, y, Math.max(2, side), Math.max(2, side));
        } else {
          ctx.strokeStyle = palette.css("signal", 0.9);
          ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, side, side);
        }
        if (side > 60 && side < width * 4) {
          ctx.fillStyle = isLast ? palette.css("void") : palette.css("muted");
          ctx.fillText(`${dict.usStage[s.stage] ?? s.stage} ${s.period}`.toUpperCase(), Math.max(8, x + 6), clamp(y + 14, 14, height - 60));
        }
      });

      if (travel < 1) {
        audio.tone(0.07, 2400 * Math.pow(0.03, travel)); // a falling tone
        audio.sub(0.3 + 0.6 * travel, 50 - 14 * travel);
        audio.noise(0.1 * travel, 4000);
      } else if (!landed) {
        landed = true;
        audio.hush();
        audio.impact(1);
      }
      readout(dict.hud.zoom({ zoom, stages }));
    },

    explain: ({ data, dict }) => dict.scenes.zoom(data),
  };
}
