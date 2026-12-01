import type { AgeSplit, ApiSnapshot, Article, DojCase, OriginsResponse, Survivor, UsStage } from "./types";

export const PURPOSES = ["forcedLabour", "sexualExploitation", "otherPurposes", "organRemoval"] as const;
export type PurposeId = (typeof PURPOSES)[number];

export interface CountryRow { iso3: string; name: string; values: Map<number, number>; headline: number | null }

/** Everything the scenes draw, computed once per data refresh from the live API. */
export interface Derived {
  estimated: number;
  estimatedYear: number;
  labour: number;
  marriage: number;
  profitPerYear: number;
  detected: number;
  year: number;
  reporting: number | null;
  /** children / adults among detected victims, where countries reported both; null when unavailable */
  age: AgeSplit | null;
  countries: CountryRow[];
  firstYear: number;
  lastYear: number;
  maxCountryValue: number;
  silent: number;
  purposes: Record<PurposeId, number>;
  cases: (DojCase & { stage: NonNullable<DojCase["stage"]> })[];
  sentencedYears: number;
  lifeSentences: number;
  articles: Article[];
  headlineArticles: number;
  us: UsStage[];
  peoplePerConviction: number | null;
  survivors: Survivor[];
  /** where identified victims come from (CTDC); null when the file is missing */
  origins: OriginsResponse | null;
  stale: boolean;
  readAt: Date;
}

export function derive(s: ApiSnapshot): Derived {
  const stage = (id: string) => s.funnel?.stages.find((x) => x.id === id);
  const est = stage("estimated");
  const det = stage("detected");
  const year = s.detected?.headlineYear.year ?? det?.year ?? 2023;

  let maxCountryValue = 1;
  const countries: CountryRow[] = (s.detected?.countries ?? [])
    .filter((c) => c.iso3)
    .map((c) => {
      const values = new Map<number, number>();
      for (const r of c.timeSeries) if (r.value != null) { values.set(r.year, r.value); maxCountryValue = Math.max(maxCountryValue, r.value); }
      return { iso3: c.iso3!, name: c.country, values, headline: c.headlineYearValue?.value ?? null };
    })
    .sort((a, b) => (b.headline ?? -1) - (a.headline ?? -1));

  const purposes = { forcedLabour: 0, sexualExploitation: 0, otherPurposes: 0, organRemoval: 0 };
  for (const c of s.detected?.countries ?? [])
    for (const id of PURPOSES) purposes[id] += c.byPurpose[id]?.find((r) => r.year === year)?.value ?? 0;

  const years = (s.detected?.byYear ?? []).map((r) => r.year);
  const cases = (s.cases?.cases ?? [])
    .filter((c): c is Derived["cases"][number] => c.confidence !== "low" && c.stage !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
  let months = 0, lifeSentences = 0;
  for (const c of cases) {
    if (c.stage === "sentenced" && c.sentence?.months) months += c.sentence.months;
    if (c.sentence?.life) lifeSentences++;
  }
  const articles = s.news?.articles ?? [];
  const ratio = s.us?.computed?.convictions_per_estimated?.value;

  return {
    estimated: est?.value ?? 50_000_000,
    estimatedYear: est?.year ?? 2021,
    labour: est?.breakdown?.forcedLabour ?? 27_600_000,
    marriage: est?.breakdown?.forcedMarriage ?? 22_000_000,
    profitPerYear: est?.related?.forcedLabourProfitUsdPerYear ?? 236_000_000_000,
    detected: det?.value ?? s.detected?.headlineYear.total ?? 0,
    year,
    reporting: det?.countriesReporting ?? s.detected?.headlineYear.countries ?? null,
    age: s.detected?.headlineAge && s.detected.headlineAge.children + s.detected.headlineAge.adults > 0 ? s.detected.headlineAge : null,
    countries,
    firstYear: years.length ? Math.min(...years) : year,
    lastYear: years.length ? Math.max(...years) : year,
    maxCountryValue,
    silent: countries.filter((c) => c.headline == null).length,
    purposes,
    cases,
    sentencedYears: Math.round(months / 12),
    lifeSentences,
    articles,
    headlineArticles: articles.filter((a) => a.relevance === "title").length,
    us: s.us?.stages ?? [],
    peoplePerConviction: ratio ? Math.round(1 / ratio) : null,
    // oldest first: the same sentences, across more than two centuries
    survivors: (s.survivors?.survivors ?? []).filter((v) => v.quote_en).sort((a, b) => (a.source_date ?? "").localeCompare(b.source_date ?? "")),
    origins: s.origins?.flows?.length ? s.origins : null,
    stale: [s.funnel, s.detected, s.cases, s.news].some((r) => !r || r.stale),
    readAt: s.readAt,
  };
}
