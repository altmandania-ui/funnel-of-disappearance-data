// Shapes of the JSON the data server returns (only the fields the installation uses).

export interface YearValue { year: number; value: number | null }

export interface DetectedCountry {
  iso3: string | null;
  country: string;
  headlineYearValue: YearValue | null;
  timeSeries: YearValue[];
  byPurpose: Record<string, YearValue[]>;
}
export interface YearTotal { year: number; countries: number; total: number }
export interface AgeSplit { year: number; countries: number; children: number; adults: number }
export interface DetectedResponse { headlineYear: YearTotal; headlineAge?: AgeSplit | null; byYear: YearTotal[]; countries: DetectedCountry[]; stale: boolean }

export interface FunnelStage {
  id: string;
  value: number | null;
  year?: number;
  breakdown?: Record<string, number>;
  related?: { forcedLabourProfitUsdPerYear?: number };
  countriesReporting?: number | null;
}
export interface FunnelResponse { stages: FunnelStage[]; stale: boolean }

export interface UsStage { stage: string; value: number; period: string; label_he: string }
export interface UsFunnelResponse { stages: UsStage[]; computed?: { convictions_per_estimated?: { value: number } | null } }

export type CaseStage = "charged" | "pleaded" | "convicted" | "sentenced";
export interface DojCase {
  date: string;
  title: string;
  stage: CaseStage | null;
  confidence: "high" | "medium" | "low";
  sentence: { months: number | null; life: boolean } | null;
  minorVictims: boolean | null;
}
export interface CasesResponse { cases: DojCase[]; stale: boolean }

export interface Article { title: string; image: string | null; relevance: "title" | "body-only" }
export interface NewsResponse { articles: Article[]; stale: boolean }

export interface Survivor {
  id: string;
  name: string;
  quote_en: string | null;
  one_line_he: string | null;
  image_url: string | null;
  image_rights_note: string | null;
  /** "slavery" marks historical authors of published slave narratives */
  trafficking_type: "sex" | "labor" | "slavery" | null;
  source_url: string | null;
  source_publisher: string;
  source_date: string | null;
}
export interface SurvivorsResponse { survivors: Survivor[] }

export interface PlaceCount { iso3: string; iso2: string; count: number }
/** Aggregates of the CTDC Global Synthetic Dataset: citizenship and country of exploitation of identified victims. */
export interface OriginsResponse {
  years: [number, number];
  records: number;
  /** records where both the citizenship and the country of exploitation are published */
  withBoth: number;
  abroad: number;
  home: number;
  origins: PlaceCount[];
  destinations: PlaceCount[];
  flows: { from: string; to: string; count: number }[];
}

export interface ApiSnapshot {
  origins: OriginsResponse | null;
  funnel: FunnelResponse | null;
  us: UsFunnelResponse | null;
  detected: DetectedResponse | null;
  cases: CasesResponse | null;
  news: NewsResponse | null;
  survivors: SurvivorsResponse | null;
  readAt: Date;
}
