import type { Survivor } from "../data/types";
import type { Env, Scene } from "../engine/scene";

/** A standing figure, 9 × 20 cells. '#' cells are filled with the person's bits. */
const FIGURE = [
  "...###...",
  "..#####..",
  "..#####..",
  "...###...",
  "....#....",
  "..#####..",
  ".#######.",
  "#########",
  "#.#####.#",
  "#.#####.#",
  "#.#####.#",
  "#.#####.#",
  "..#####..",
  "..##.##..",
  "..##.##..",
  "..##.##..",
  "..##.##..",
  "..##.##..",
  "..##.##..",
  ".###.###.",
];
const COLS = 9, ROWS = FIGURE.length;
const GLYPH_W = 0.62, GLYPH_H = 0.96; // cell size relative to the font size
const FADE_SECONDS = 150;             // an unheard figure is almost gone after this long
const REPAINT_SECONDS = 0.14;         // the bits shimmer about 7 times a second, no faster

interface Figure { voice: Survivor; x: number; y: number; w: number; h: number; bits: string }

/** The person's own name, as the bits a computer stores it in. */
function nameBits(name: string): string {
  return [...new TextEncoder().encode(name)].map((b) => b.toString(2).padStart(8, "0")).join("");
}

/**
 * 08 — After the noise, quiet. Every survivor is a figure built from 0s and 1s — the bits of
 * their own name, which is all a database holds of a person. Nothing plays by itself here:
 * the viewer presses a figure, and that person's words are read out and their story is shown.
 * Only entries a person has approved are ever served by /api/survivors; with none, this scene is skipped.
 */
export function createVoicesScene(onSelect: (voice: Survivor | null) => void): Scene {
  let figures: Figure[] = [], size = 8;
  let hover = -1, selected = -1, dirty = true, lastPaint = -1;
  const heard = new Set<string>();

  function layout({ width, height, data }: Env) {
    const left = 32, top = 76, areaW = width - left * 2, areaH = height * 0.56 - top;
    const n = data.survivors.length;
    // the number of rows that lets the figures be as large as possible
    let best = { rows: 1, size: 0 };
    for (let rows = 1; rows <= 6; rows++) {
      const cols = Math.ceil(n / rows);
      const s = Math.min((areaW / cols) * 0.8 / (COLS * GLYPH_W), (areaH / rows) * 0.86 / (ROWS * GLYPH_H));
      if (s > best.size) best = { rows, size: s };
    }
    size = Math.max(4, Math.floor(best.size));
    const cols = Math.ceil(n / best.rows), cellW = areaW / cols, cellH = areaH / best.rows;
    const w = COLS * GLYPH_W * size, h = ROWS * GLYPH_H * size;
    figures = data.survivors.map((voice, i) => {
      const inRow = Math.min(cols, n - Math.floor(i / cols) * cols); // centre a short last row
      const rowLeft = left + (areaW - inRow * cellW) / 2;
      return { voice, w, h, bits: nameBits(voice.name), x: rowLeft + (i % cols) * cellW + (cellW - w) / 2, y: top + Math.floor(i / cols) * cellH + (cellH - h) / 2 };
    });
  }

  const at = (x: number, y: number) => figures.findIndex((f) => x >= f.x - 4 && x <= f.x + f.w + 4 && y >= f.y - 4 && y <= f.y + f.h + 4);

  return {
    id: "voices",
    duration: 90, // only used in kiosk mode; otherwise the scene stays until the viewer moves on
    interactive: true,
    enabled: (d) => d.survivors.length > 0,

    enter(env) {
      layout(env);
      hover = -1;
      dirty = true;
      lastPaint = -1;
      if (selected >= figures.length) selected = -1;
      onSelect(selected >= 0 ? figures[selected]!.voice : null);
    },
    leave() { selected = -1; onSelect(null); },

    pointer(env, type, x, y) {
      const i = type === "leave" ? -1 : at(x, y);
      if (i !== hover) { hover = i; dirty = true; }
      if (type === "down" && i >= 0) {
        selected = i;
        heard.add(figures[i]!.voice.id);
        dirty = true;
        env.audio.hush();
        env.audio.impact(0.5);
        onSelect(figures[i]!.voice);
      }
      return i >= 0;
    },

    draw({ ctx, width, height, audio, palette }, { t }) {
      if (!dirty && t - lastPaint < REPAINT_SECONDS) return;
      dirty = false;
      lastPaint = t;
      ctx.fillStyle = palette.css("void");
      ctx.fillRect(0, 0, width, height);
      ctx.font = palette.mono(size);
      ctx.textBaseline = "top";
      const cw = GLYPH_W * size, ch = GLYPH_H * size;

      figures.forEach((f, i) => {
        const isSelected = i === selected, isHover = i === hover, wasHeard = heard.has(f.voice.id);
        // whoever is not listened to disappears, slowly: fewer of their bits are drawn, and fainter
        const gone = isSelected || wasHeard ? 0 : Math.min(0.85, t / FADE_SECONDS);
        ctx.fillStyle = isSelected ? palette.css("alert") : palette.css("signal", isHover ? 1 : wasHeard ? 0.9 : 0.55 - 0.3 * gone);
        const flicker = isSelected ? 0.25 : isHover ? 0.12 : 0.03; // a pressed figure comes alive
        let k = 0;
        for (let r = 0; r < ROWS; r++) {
          const row = FIGURE[r]!;
          for (let c = 0; c < COLS; c++) {
            if (row[c] !== "#") continue;
            let bit = f.bits[k++ % f.bits.length]!;
            if (!isHover && Math.random() < gone * 0.75) continue;
            if (Math.random() < flicker) bit = bit === "0" ? "1" : "0";
            ctx.fillText(bit, f.x + c * cw, f.y + r * ch);
          }
        }
        if (isHover || isSelected) {
          ctx.font = palette.mono(10);
          ctx.fillStyle = palette.css(isSelected ? "alert" : "signal");
          const label = f.voice.name.toUpperCase(), lw = ctx.measureText(label).width;
          ctx.fillText(label, Math.max(8, Math.min(width - lw - 8, f.x + f.w / 2 - lw / 2)), f.y + f.h + 6);
          ctx.font = palette.mono(size);
        }
      });
      ctx.textBaseline = "alphabetic";
      audio.sub(selected >= 0 ? 0.05 : 0.16, 38); // the hum steps back while someone is being heard
      audio.heart(selected >= 0 ? 0 : 46);
      audio.breath(selected >= 0 ? 0.15 : 0.55); // they are in the room with you
    },

    explain: ({ data, dict }) => dict.scenes.voices(data),
  };
}
