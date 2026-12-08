import type { Voice } from "virtual:voices";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import land110 from "world-atlas/land-110m.json";
import { escapeHtml as e } from "../ui/dom";
import { exact, lang } from "../ui/lang";
import { archiveData, country } from "./archive";

/**
 * One real person's road: from the country she was taken from to the country she was held in, as her
 * own published story names them (survivors.json: origin_country, held_in). Nothing about her is added.
 * Around her road, what the records say about the same road and the same two countries: the CTDC
 * route, the Global Slavery Index estimate and the victims each country's authorities identified (UNODC).
 * The map: Natural Earth land at 1:110m (world-atlas, public domain), on a grid of longitude and
 * latitude; the distance between the two countries is ours.
 */
const t = (he: string, en: string) => (lang === "en" ? en : he);
const num = (n: number) => n.toLocaleString("en-US");

/** roughly the middle of each country these roads touch (latitude, longitude) */
const MID: Record<string, [number, number]> = {
  PHL: [12.9, 121.8], IDN: [-2.5, 118], MWI: [-13.3, 34.3], CMR: [5.7, 12.4], USA: [39.8, -98.6], MEX: [23.6, -102.5],
  NGA: [9.1, 8.7], UKR: [48.4, 31.2], MDA: [47.4, 28.4], VNM: [14.1, 108.3], GBR: [54, -2], ISR: [31, 34.9], IND: [22, 79], CHN: [35, 103],
};
function km(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return Math.round((2 * 6371 * Math.asin(Math.sqrt(h))) / 100) * 100;
}

/** the land, as rings of [longitude, latitude] */
const RINGS: [number, number][][] = (() => {
  const topo = land110 as unknown as Topology<{ land: GeometryCollection }>;
  const geo = feature(topo, topo.objects.land) as unknown as { features: { geometry: { type: string; coordinates: unknown } }[] } | { geometry: { type: string; coordinates: unknown } };
  const geoms = "features" in geo ? geo.features.map((f) => f.geometry) : [geo.geometry];
  const out: [number, number][][] = [];
  for (const g of geoms) {
    const polys = (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as [number, number][][][];
    for (const poly of polys) out.push(poly[0]!);
  }
  return out;
})();

let clips = 0;
function map(from: string, to: string | null): string {
  const a = MID[from], b = to ? MID[to] : undefined;
  if (!a) return "";
  // the map is turned so the road sits in the middle, and goes the short way round
  const dLon = b ? ((b[1] - a[1] + 540) % 360) - 180 : 0, centre = a[1] + dLon / 2;
  const x = (lon: number) => ((((lon - centre + 540) % 360) - 180) + 180) * (340 / 360) + 10;
  const y = (lat: number) => (90 - lat) * (160 / 180) + 10;
  let grid = "";
  for (let lon = -180; lon < 180; lon += 30) { const gx = x(lon); grid += `<line x1="${gx.toFixed(1)}" y1="10" x2="${gx.toFixed(1)}" y2="170"/>`; }
  for (let lat = -60; lat <= 60; lat += 30) grid += `<line x1="10" y1="${y(lat).toFixed(1)}" x2="350" y2="${y(lat).toFixed(1)}"${lat === 0 ? ' class="r-eq"' : ""}/>`;
  // the land: each ring is unwrapped around the centre so it never jumps across the map, drawn again one
  // world to the left and right, and cut at the frame. A ring that goes all the way round (Antarctica) is
  // closed along the pole.
  const ux = (u: number) => (u + 180) * (340 / 360) + 10;
  let land = "";
  for (const ring of RINGS) {
    const pts: [number, number][] = [];
    let u = 0, prev = 0;
    ring.forEach(([lon, lat], k) => {
      u = k ? u + ((((lon - prev) + 540) % 360) - 180) : ((((lon - centre) + 540) % 360) - 180);
      prev = lon;
      pts.push([u, lat]);
    });
    const drift = pts[pts.length - 1]![0] - pts[0]![0];
    if (Math.abs(drift) > 180) {
      const pole = pts.reduce((s, q) => s + q[1], 0) < 0 ? -90 : 90;
      pts.push([pts[pts.length - 1]![0], pole], [pts[0]![0], pole]);
    }
    for (const off of [-360, 0, 360]) {
      const xs = pts.map((q) => ux(q[0] + off));
      if (Math.max(...xs) < 10 || Math.min(...xs) > 350) continue;
      land += pts.map((q, k) => `${k ? "L" : "M"}${ux(q[0] + off).toFixed(1)} ${y(q[1]).toFixed(1)}`).join("") + "Z";
    }
  }
  const clip = `r-clip-${++clips}`;
  const p = [x(a[1]), y(a[0])] as const, q = b ? ([x(b[1]), y(b[0])] as const) : null;
  const lift = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.28 : 0;
  const mid = q ? [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - lift] : null;
  const label = (pt: readonly [number, number], iso: string, under: boolean) => `<text x="${pt[0].toFixed(1)}" y="${(pt[1] + (under ? 13 : -8)).toFixed(1)}" text-anchor="middle">${e(country(iso))}</text>`;
  return `<svg class="r-map" viewBox="0 0 360 180" role="img" aria-label="${e(t(`מפה: מ${country(from)}${to ? ` אל ${country(to)}` : ""}`, `Map: from ${country(from)}${to ? ` to ${country(to)}` : ""}`))}">
    <rect x="10" y="10" width="340" height="160" class="r-map__frame"/><g class="r-map__grid">${grid}</g><defs><clipPath id="${clip}"><rect x="10" y="10" width="340" height="160"/></clipPath></defs><path class="r-map__land" clip-path="url(#${clip})" d="${land}"/>
    ${q && mid ? `<path class="r-map__road" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}" pathLength="1"/>` : ""}
    <circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" class="r-map__from"/>${q ? `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.4" class="r-map__to"/>` : ""}
    ${label(p, from, true)}${q && to ? label(q, to, q[1] > p[1]) : ""}</svg>`;
}

function place(iso: string, role: [string, string]): string {
  const { gsi, gsiSource, detected } = archiveData();
  const g = gsi.find((c) => c.iso3 === iso), d = detected.get(iso)?.latest;
  return `<section class="r-block"><span class="k-label">${t(role[0], role[1])} · ${e(country(iso))}</span>
    ${g?.prevalencePer1000 != null ? `<p class="a-plain">${t(`${g.prevalencePer1000.toFixed(1)} מכל 1,000 תושבים חיים שם בעבדות מודרנית, בערך ${num(g.estimatedPeople ?? 0)} בני אדם (אומדן לשנת ${gsiSource?.referenceYear ?? ""}).`, `${g.prevalencePer1000.toFixed(1)} in every 1,000 people there live in modern slavery, about ${num(g.estimatedPeople ?? 0)} people (estimate for ${gsiSource?.referenceYear ?? ""}).`)}</p>` : ""}
    <p class="a-plain">${d?.value != null ? t(`הרשויות זיהו ${num(d.value)} קורבנות סחר ב־${d.year}.`, `Its authorities identified ${num(d.value)} trafficking victims in ${d.year}.`) : t("לא דווח לאו״ם על קורבנות שזוהו.", "No identified victims were reported to the UN.")}</p>
    <button class="r-inline" data-country="${iso}">${t(`עוד על ${country(iso)} בארכיון`, `More on ${country(iso)} in the archive`)}</button></section>`;
}

export function roadBody(v: Voice): string {
  const from = v.origin_country, to = v.held_in;
  const { origins, gsiSource } = archiveData();
  if (!from) return `<p class="a-plain">${t("הסיפור שפורסם לא מזכיר מאיפה היא באה, ולכן אין כאן דרך לצייר.", "Her published story does not name where she came from, so there is no road to draw.")}</p>`;
  const flow = to ? origins?.flows.find((f) => f.from === from && f.to === to) : undefined;
  const a = MID[from], b = to ? MID[to] : undefined;
  return `${map(from, to)}
    ${a && b ? `<p class="k-note r-km">${t(`בערך ${num(km(a, b))} ק״מ בקו אווירי, ממרכז מדינה למרכז מדינה (חישוב שלנו).`, `About ${num(km(a, b))} km as the crow flies, from the middle of one country to the other (our calculation).`)}</p>` : ""}
    <section class="r-block"><span class="k-label">${t("הדרך שלה, במילים שפורסמו", "Her road, in the published words")}</span><p class="a-plain">${e(exact(v.one_line_he))}</p></section>
    ${flow ? `<section class="r-block"><span class="k-label">${t("אותה דרך, ברשומות", "The same road, in the records")}</span>
      <p class="k-value r-big" dir="ltr">${num(flow.count)}</p><p class="a-plain">${t(`רשומות נוספות של קורבנות סחר שזוהו, אזרחי ${country(from)} שהוחזקו ב${country(to!)}.`, `more records of identified trafficking victims: citizens of ${country(from)} held in ${country(to!)}.`)}</p>
      <p class="k-note">${e(origins?.source.name ?? "")}. ${t("רשומות סינתטיות.", "Synthetic records.")}</p></section>` : ""}
    ${place(from, ["משם", "From"])}${to && to !== from ? place(to, ["לשם", "To"]) : ""}
    <p class="k-note r-src">${gsiSource ? e(gsiSource.credit) : ""}. ${t("UNODC, דרך מאגר ה־SDG של האו״ם (16.2.2).", "UNODC, through the UN SDG database (16.2.2).")} ${t("המדינות לקוחות מתוך הסיפור שפורסם בלבד.", "The countries are taken only from her published story.")}</p>`;
}
