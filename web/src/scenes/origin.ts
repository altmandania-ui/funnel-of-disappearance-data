import { easeInOut, seeded, span } from "../engine/math";
import type { Scene } from "../engine/scene";

const PEOPLE_PER_MARK = 25;

/**
 * 03 — Where they come from. On the left, the countries the identified victims are citizens of; on the
 * right, the countries where they were exploited. Every moving mark is a fixed number of people on
 * their way from one to the other, and the stream never stops. White marks cross a border. Marks in the
 * accent colour never left: they were exploited in their own country.
 */
export function createOriginScene(): Scene {
  interface Mark { flow: number; offset: number; speed: number; drift: number }
  let marks: Mark[] = [];
  let started = -1;
  const names = new Map<string, string>();

  return {
    id: "origin",
    duration: 22,
    enabled: (d) => !!d.origins,

    enter({ data, dict }) {
      const o = data.origins!, random = seeded(7);
      marks = [];
      o.flows.forEach((f, flow) => {
        for (let i = 0; i < Math.max(1, Math.round(f.count / PEOPLE_PER_MARK)); i++)
          marks.push({ flow, offset: random(), speed: 0.045 + random() * 0.05, drift: (random() - 0.5) * 10 });
      });
      started = -1;
      const display = new Intl.DisplayNames([dict.lang], { type: "region" });
      names.clear();
      for (const place of [...o.origins, ...o.destinations]) names.set(place.iso3, display.of(place.iso2) ?? place.iso3);
    },

    draw({ ctx, width, height, data, audio, palette, dict, readout }, { p, t }) {
      const o = data.origins!;
      ctx.fillStyle = palette.css("void");
      ctx.fillRect(0, 0, width, height);
      const label = Math.min(150, width * 0.2), left = label + 16, right = width - label - 16;
      const top = 70, bottom = 120;
      const rowY = (i: number, count: number) => top + ((height - top - bottom) * (i + 0.5)) / count;
      const originRow = new Map(o.origins.map((c, i) => [c.iso3, i])), destinationRow = new Map(o.destinations.map((c, i) => [c.iso3, i]));
      const maxCount = Math.max(o.origins[0]!.count, o.destinations[0]!.count);

      // the two lists: a name and a bar as long as the number of people
      ctx.font = palette.sans(Math.max(10, Math.min(13, (height - top - bottom) / o.origins.length - 4)), 400);
      ctx.textBaseline = "middle";
      const list = (places: typeof o.origins, x: number, side: -1 | 1) => places.forEach((c, i) => {
        const y = rowY(i, places.length), shown = span(p, 0.01 * i, 0.01 * i + 0.06);
        ctx.fillStyle = palette.css("signal", 0.85 * shown);
        ctx.textAlign = side < 0 ? "right" : "left";
        ctx.fillText(names.get(c.iso3) ?? c.iso3, x + side * 22, y);
        ctx.fillStyle = palette.css("muted", shown);
        const length = 14 * Math.sqrt(c.count / maxCount);
        ctx.fillRect(side < 0 ? x - 4 - length : x + 4, y - 1, length, 2);
      });
      list(o.origins, left, -1);
      list(o.destinations, right, 1);

      // the flows open one after another, largest first, and then keep running
      const open = Math.floor(span(p, 0.08, 0.6) * o.flows.length);
      if (open !== started) {
        if (open > started && open > 0) { audio.click(0.5); audio.blip(60 + (open % 12) * 5, 0.2, 0.35); }
        started = open;
      }
      let moving = 0, home = 0;
      for (const m of marks) {
        if (m.flow >= open) continue;
        const f = o.flows[m.flow]!, from = originRow.get(f.from), to = destinationRow.get(f.to);
        if (from == null || to == null) continue;
        const u = (t * m.speed + m.offset) % 1;
        const y0 = rowY(from, o.origins.length), y1 = rowY(to, o.destinations.length);
        const x = left + (right - left) * u, y = y0 + (y1 - y0) * easeInOut(u) + m.drift * Math.sin(u * Math.PI);
        const same = f.from === f.to;
        ctx.fillStyle = palette.css(same ? "alert" : "signal", (same ? 0.95 : 0.6) * Math.sin(u * Math.PI) ** 0.4);
        ctx.fillRect(x, y, 2, 2);
        moving++;
        if (same) home++;
      }
      audio.noise(0.15 + 0.6 * (moving / Math.max(1, marks.length)));
      audio.sub(0.3 + 0.4 * (moving / Math.max(1, marks.length)), 40);
      readout(dict.hud.origin({ unit: PEOPLE_PER_MARK, moving: moving * PEOPLE_PER_MARK, home: home * PEOPLE_PER_MARK }));
    },

    explain: ({ data, dict }) => dict.scenes.origin(data, { unit: PEOPLE_PER_MARK }),
  };
}
