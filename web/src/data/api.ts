import type { ApiSnapshot } from "./types";

// The browser only ever talks to our own data server; no source API is called from here.
// The public (GitHub Pages) build has no server: it reads a snapshot of the same routes instead.
declare const __STATIC_DATA__: boolean;

const ROUTES = {
  funnel: "/api/funnel",
  us: "/api/funnel?country=USA",
  detected: "/api/detected",
  cases: "/api/cases?limit=2000",
  news: "/api/news?hours=24&limit=300",
  survivors: "/api/survivors",
  origins: "/api/origins",
} as const;

async function getJSON<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(path, { cache: "no-store" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null; // a failed route must never take the installation down
  }
}

export async function fetchSnapshot(): Promise<ApiSnapshot> {
  const keys = Object.keys(ROUTES) as (keyof typeof ROUTES)[];
  const values = await Promise.all(keys.map((k) => getJSON<unknown>(__STATIC_DATA__ ? `${import.meta.env.BASE_URL}data/${k}.json` : ROUTES[k])));
  const out: Record<string, unknown> = { readAt: new Date() };
  keys.forEach((k, i) => (out[k] = values[i]));
  return out as unknown as ApiSnapshot;
}
