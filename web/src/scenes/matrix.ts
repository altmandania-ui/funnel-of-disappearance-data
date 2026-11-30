import { span } from "../engine/math";
import type { Scene } from "../engine/scene";

/**
 * 02 — A barcode matrix: one row per country, one column per year. The denser the barcode,
 * the more victims that country detected that year. After the sweep, every country that
 * reported nothing for the headline year is marked.
 */
export function createMatrixScene(): Scene {
  const SWEEP_END = 0.6, MARK_START = 0.66;
  let lastColumn = -1;

  return {
    id: "matrix",
    duration: 30,
    enabled: (d) => d.countries.length > 0,
    enter() { lastColumn = -1; },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { p, t }) {
      ctx.fillStyle = palette.css("void");
      ctx.fillRect(0, 0, width, height);
      const rows = data.countries.length, cols = data.lastYear - data.firstYear + 1;
      const top = 64, bottom = 76, left = 56, right = 40;
      const rowH = (height - top - bottom) / rows, colW = (width - left - right) / cols;
      const barH = Math.max(1, rowH - 0.6);
      const reveal = span(p, 0, SWEEP_END) * cols, column = Math.floor(reveal);
      const logMax = Math.log10(data.maxCountryValue + 1);
      const headlineCol = data.year - data.firstYear;

      if (column !== lastColumn && column < cols) {
        lastColumn = column;
        audio.click(0.5);
        audio.blip(55 + column * 6, 0.18, 0.5, "square");
      }

      for (let r = 0; r < rows; r++) {
        const row = data.countries[r]!, y = top + r * rowH;
        for (let c = 0; c < Math.min(cols, Math.ceil(reveal)); c++) {
          const v = row.values.get(data.firstYear + c);
          if (v == null) continue;
          const weight = Math.log10(v + 1) / logMax;
          const lines = Math.max(1, Math.round((weight * colW) / 2.2));
          ctx.fillStyle = palette.css("signal", c === headlineCol ? 1 : 0.3 + 0.6 * weight);
          const x = left + c * colW;
          for (let i = 0; i < lines; i++) ctx.fillRect(x + (i * (colW - 2)) / lines, y, 1, barH);
        }
        if (p > MARK_START && row.headline == null) {
          const pulse = 0.55 + 0.45 * Math.sin(r * 1.7 + t * 3);
          ctx.fillStyle = palette.css("alert", span(p, MARK_START, MARK_START + 0.08) * pulse);
          ctx.fillRect(left + headlineCol * colW, y, colW - 2, barH);
          ctx.fillRect(left - 8, y, 4, barH);
        }
      }

      if (p < SWEEP_END) {
        ctx.fillStyle = palette.css("signal");
        ctx.fillRect(left + reveal * colW, top - 20, 1, height - top - bottom + 40);
        audio.tone(0.04, 9000);
      } else if (p > MARK_START) {
        audio.tone(0);
        audio.sub(0.5 + 0.4 * Math.sin(t * 2.2), 34); // the silence has a sound
      }

      ctx.font = palette.mono(9);
      ctx.fillStyle = palette.css("muted");
      for (let c = 0; c < cols; c += 2) ctx.fillText(String(data.firstYear + c), left + c * colW, height - bottom + 16);
      readout(dict.hud.matrix({ rows, cols, year: data.year, silent: p > MARK_START ? data.silent : null }));
    },

    explain: ({ data, dict }) => dict.scenes.matrix(data),
  };
}
