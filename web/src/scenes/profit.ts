import type { Scene } from "../engine/scene";

/**
 * 07 — Profit in real time. One pixel per dollar of illegal profit from forced labour, at the
 * true rate (annual estimate divided into seconds). White floods the screen from the top down
 * and the sound keeps rising with it. It does not stop while you watch.
 */
export function createProfitScene(): Scene {
  const DOLLARS_PER_PIXEL = 1;
  let image: ImageData, pixels: Uint32Array, filled = 0;
  const perSecond = (profitPerYear: number) => profitPerYear / (365.25 * 86400);

  return {
    id: "profit",
    duration: 40,

    enter({ ctx, width, height, palette }) {
      image = ctx.createImageData(width, height);
      pixels = new Uint32Array(image.data.buffer);
      pixels.fill(palette.u32("void"));
      filled = 0;
    },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { t, dt }) {
      const total = width * height;
      const dollars = perSecond(data.profitPerYear) * t;
      const target = Math.min(total, Math.floor(dollars / DOLLARS_PER_PIXEL));
      const white = palette.u32("signal"), black = palette.u32("void");
      if (target < filled) pixels.fill(black, target, Math.min(total, filled + width * 2)); // rewound
      pixels.fill(white, filled, target);
      filled = target;
      // a torn leading edge: the two rows ahead of the flood flicker
      const edgeEnd = Math.min(total, target + width * 2);
      for (let i = target; i < edgeEnd; i++) pixels[i] = Math.random() < 0.5 ? white : black;
      ctx.putImageData(image, 0, 0);

      const share = target / total;
      audio.noise(0.25 + share * 2, 6000 - share * 5000);
      audio.sub(0.5 + share * 2, 34 + share * 40);
      audio.tone(0.03 + share * 0.2, 400 + share * 6000);
      if (dt > 0 && Math.random() < 0.08) audio.click(0.3);
      readout(dict.hud.profit({ dollarsPerPixel: DOLLARS_PER_PIXEL, dollars: Math.floor(dollars), share }));
    },

    explain: ({ data, width, height, dict }) =>
      dict.scenes.profit(data, { dollarsPerPixel: DOLLARS_PER_PIXEL, perSecond: Math.round(perSecond(data.profitPerYear)), secondsToFill: Math.round((width * height * DOLLARS_PER_PIXEL) / perSecond(data.profitPerYear)) }),
  };
}
