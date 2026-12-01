import { PURPOSES } from "../data/derive";
import { span } from "../engine/math";
import type { Scene } from "../engine/scene";

/**
 * 03 — Four oscilloscope traces, one per purpose of exploitation. Amplitude and frequency
 * follow the number of victims detected. Organ removal is the trace that barely moves.
 */
export function createSignalScene(): Scene {
  return {
    id: "signal",
    duration: 14,
    enabled: (d) => PURPOSES.some((id) => d.purposes[id] > 0),
    enter() {},

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { p, t }) {
      ctx.fillStyle = palette.css("void", 0.35); // short trails
      ctx.fillRect(0, 0, width, height);
      const values = PURPOSES.map((id) => data.purposes[id]);
      const max = Math.max(1, ...values);
      const band = (height - 150) / values.length;

      values.forEach((v, i) => {
        const share = v / max;
        const centre = 70 + band * (i + 0.5);
        const amplitude = share * band * 0.44 * span(p, i * 0.06, i * 0.06 + 0.2);
        const frequency = 0.004 + share * 0.03;
        ctx.strokeStyle = i === 0 ? palette.css("alert") : palette.css("signal", 0.9);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const wave = Math.sin(x * frequency + t * (2 + i)) * Math.sin(x * 0.0011 - t * 0.7) + (Math.random() - 0.5) * 0.2 * share;
          const y = centre + wave * amplitude;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        // one tick per 100 victims along the baseline
        ctx.fillStyle = palette.css("signal", 0.28);
        const ticks = Math.round(v / 100);
        for (let k = 0; k < ticks; k++) ctx.fillRect((k / ticks) * width, centre + band * 0.46, 1, 4);
      });

      audio.sub(0.7 + 0.2 * Math.sin(t * 5), 44 + 6 * Math.sin(t * 0.7));
      audio.noise(0.12 + 0.1 * Math.abs(Math.sin(t * 2.5)), 5000);
      audio.tone(0.02, 11000);
      readout(dict.hud.signal(data.purposes));
    },

    explain: ({ data, dict }) => dict.scenes.signal(data),
  };
}
