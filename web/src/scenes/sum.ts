import { ILO_2022 as ILO } from "../data/facts";
import type { Derived } from "../data/derive";
import type { ColorName } from "../engine/palette";
import { span } from "../engine/math";
import type { Scene } from "../engine/scene";

const CELL = 4; // one square of the field, in pixels (3 lit + 1 gap)

export type SumItemId = "children" | "records" | "detected" | "cases" | "articles" | "voices";
export interface SumItem { id: SumItemId; count: number; color: ColorName }

/** Everything the piece has shown that can be counted, largest first. */
export function sumItems(d: Derived): SumItem[] {
  const all: SumItem[] = [
    { id: "children", count: ILO.childrenInForcedLabour, color: "signal" },
    { id: "records", count: d.origins?.records ?? 0, color: "cold" },
    { id: "detected", count: d.detected, color: "alert" },
    { id: "cases", count: d.cases.length, color: "signal" },
    { id: "articles", count: d.articles.length, color: "cold" },
    { id: "voices", count: d.survivors.length, color: "alert" },
  ];
  return all.filter((item) => item.count > 0).sort((a, b) => b.count - a.count);
}

/**
 * Everything together, on one scale. The whole field is the global estimate: every square is the
 * same number of people. Then each thing the piece has shown is lit inside it, one after another, at that
 * same scale: the children, every record anyone holds, the victims found in a year, the cases, today's
 * headlines, the people who speak here. What stays dark is everyone nobody has counted.
 */
export function createSumScene(): Scene {
  let field: HTMLCanvasElement | null = null;
  let landed = -1;

  return {
    id: "sum",
    duration: 22,
    enter({ width, height, palette }) {
      field = document.createElement("canvas");
      field.width = width; field.height = height;
      const f = field.getContext("2d")!;
      f.fillStyle = palette.css("muted", 0.4);
      for (let y = 0; y + CELL <= height; y += CELL) for (let x = 0; x + CELL <= width; x += CELL) f.fillRect(x, y, CELL - 1, CELL - 1);
      landed = -1;
    },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { p, t }) {
      ctx.fillStyle = palette.css("void");
      ctx.fillRect(0, 0, width, height);
      if (field) { ctx.globalAlpha = 1 - 0.55 * span(p, 0.8, 0.95); ctx.drawImage(field, 0, 0); ctx.globalAlpha = 1; }
      const cols = Math.floor(width / CELL), cells = cols * Math.floor(height / CELL);
      const unit = data.estimated / cells, items = sumItems(data);
      const window = 0.72 / items.length;
      let start = 0, current = -1;
      const lines: { text: string; color: ColorName; alpha: number }[] = [];

      items.forEach((item, k) => {
        const shown = span(p, 0.06 + k * window, 0.06 + (k + 0.7) * window);
        const size = Math.max(1, Math.round(item.count / unit)), lit = Math.ceil(size * shown);
        if (shown > 0) {
          current = k;
          ctx.fillStyle = palette.css(item.color);
          // whole rows at once, then the cells of the partial rows
          for (let i = start; i < start + lit; ) {
            const x = i % cols, run = Math.min(cols - x, start + lit - i);
            if (x === 0 && run === cols) { const rows = Math.floor((start + lit - i) / cols); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) ctx.fillRect(c * CELL, (Math.floor(i / cols) + r) * CELL, CELL - 1, CELL - 1); i += rows * cols; }
            else { for (let c = 0; c < run; c++) ctx.fillRect((x + c) * CELL, Math.floor(i / cols) * CELL, CELL - 1, CELL - 1); i += run; }
          }
          if (size < 12) {
            // too small to find: a frame around it, and it blinks
            const x = (start % cols) * CELL, y = Math.floor(start / cols) * CELL, blink = 0.5 + 0.5 * Math.sin(t * 5 + k);
            ctx.strokeStyle = palette.css(item.color, 0.4 + 0.6 * blink);
            ctx.strokeRect(x - 5.5, y - 5.5, size * CELL + 10, CELL + 10);
          }
          lines.push({ text: dict.sum.item(item.id, item.count, item.count < unit), color: item.color, alpha: shown });
        }
        start += size;
      });

      if (current !== landed) { if (current > landed) audio.impact(0.5 + 0.5 * (current / items.length)); landed = current; }
      audio.noise(0.1 + 0.5 * span(p, 0, 0.78) * (1 - span(p, 0.8, 0.9)));
      audio.sub(0.35 + 0.5 * span(p, 0.78, 1), 34);

      // the key, bottom left: what each colour is, as it lands
      const lineHeight = 22, boxHeight = (items.length + 1) * lineHeight + 20, boxWidth = Math.min(width - 32, 470);
      const x = 16, y = height - boxHeight - 56;
      ctx.fillStyle = palette.css("void", 0.9);
      ctx.fillRect(x, y, boxWidth, boxHeight);
      ctx.font = palette.sans(14, 400);
      ctx.textBaseline = "middle"; ctx.textAlign = "left";
      const row = (i: number, text: string, color: ColorName, alpha: number) => {
        ctx.fillStyle = palette.css(color, alpha);
        ctx.fillRect(x + 12, y + 10 + (i + 0.5) * lineHeight - 4, 8, 8);
        ctx.fillStyle = palette.css("signal", alpha);
        ctx.fillText(text, x + 30, y + 10 + (i + 0.5) * lineHeight);
      };
      row(0, dict.sum.field(data.estimated), "muted", 1);
      lines.forEach((line, i) => row(i + 1, line.text, line.color, line.alpha));
      readout(dict.hud.sum({ unit: Math.round(unit), cells }));
    },

    explain: ({ data, dict }) => dict.scenes.sum(data),
  };
}
