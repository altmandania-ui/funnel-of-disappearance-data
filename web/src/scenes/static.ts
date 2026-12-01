import { easeInOut, seeded } from "../engine/math";
import type { Scene } from "../engine/scene";

/**
 * 01 — White noise. Every lit pixel is a fixed number of people in modern slavery.
 * A scan line passes down the screen and erases everyone who was never detected.
 * What stays lit, in the alert color, is the number authorities actually identified.
 */
export function createStaticScene(): Scene {
  const FILL_END = 0.32, SCAN_END = 0.56;
  let pixelUnit = 100, n = 0, nLabour = 0, nDetected = 0;
  let image: ImageData, pixels: Uint32Array;
  let frozen: Uint32Array | null = null, isDetected: Uint8Array;
  let scanDone = false;

  return {
    id: "static",
    duration: 20,

    enter({ ctx, width, height, data }) {
      // one pixel = `pixelUnit` people: the smallest round unit that keeps the field under 60% of the screen
      pixelUnit = [50, 100, 200, 250, 500, 1000, 2000].find((u) => data.estimated / u <= width * height * 0.6) ?? 5000;
      n = Math.round(data.estimated / pixelUnit);
      nLabour = Math.round(data.labour / pixelUnit);
      nDetected = Math.min(n, Math.max(1, Math.round(data.detected / pixelUnit)));
      image = ctx.createImageData(width, height);
      pixels = new Uint32Array(image.data.buffer);
      frozen = null;
      scanDone = false;
    },

    draw({ ctx, width, height, audio, palette, dict, readout }, { p }) {
      const total = width * height;
      const white = palette.u32("signal"), cold = palette.u32("cold"), alert = palette.u32("alert");
      pixels.fill(palette.u32("void"));

      if (p < FILL_END) {
        // the static builds up to its full count of people
        const share = easeInOut(p / FILL_END), k = Math.floor(n * share), labourK = nLabour * share;
        for (let i = 0; i < k; i++) pixels[(Math.random() * total) | 0] = i < labourK ? white : cold;
        audio.noise(share, 3500 - share * 2500);
        audio.sub(share * 0.9, 36 + share * 10);
      } else {
        if (!frozen) {
          frozen = new Uint32Array(n);
          for (let i = 0; i < n; i++) frozen[i] = (Math.random() * total) | 0;
          isDetected = new Uint8Array(n);
          const rand = seeded(7);
          for (let marked = 0; marked < nDetected; ) { const i = (rand() * n) | 0; if (!isDetected[i]) { isDetected[i] = 1; marked++; } }
        }
        const scanning = p < SCAN_END;
        const scanY = scanning ? Math.floor(height * easeInOut((p - FILL_END) / (SCAN_END - FILL_END))) : height;
        const below = total - scanY * width;
        for (let i = 0; i < n; i++) {
          let at = frozen[i]!;
          if (((at / width) | 0) < scanY) {
            // above the line: only the detected survive, drawn 2×2 so they can be found
            if (!isDetected[i]) continue;
            pixels[at] = alert;
            if (at + 1 < total) pixels[at + 1] = alert;
            if (at + width + 1 < total) { pixels[at + width] = alert; pixels[at + width + 1] = alert; }
          } else {
            // below the line: still noise
            if (Math.random() < 0.5) at = scanY * width + ((Math.random() * below) | 0);
            pixels[at] = i < nLabour ? white : cold;
          }
        }
        if (scanning) {
          pixels.fill(white, scanY * width, Math.min(total, (scanY + 1) * width));
          const left = 1 - scanY / height;
          audio.noise(left, 1000);
          audio.sub(left * 0.9, 46);
          audio.tone(0.1, 3000 + 9000 * (1 - left));
        } else if (!scanDone) {
          scanDone = true;
          audio.hush();
          audio.impact(1); // then nothing
        } else if (Math.random() < 0.03) audio.blip(2000 + Math.random() * 3000, 0.06, 0.05);
      }
      ctx.putImageData(image, 0, 0);
      readout(dict.hud.static({ pixelUnit, field: n, left: p < FILL_END ? null : nDetected }));
    },

    explain: ({ data, dict }) => dict.scenes.static(data, { pixelUnit }),
  };
}
