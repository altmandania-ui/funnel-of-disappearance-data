/**
 * Published findings quoted in the opening sequence. These are NOT fetched: each one was read
 * from the source page on the date below and is repeated here as the source states it.
 * Re-check them when the ILO publishes new global estimates.
 */
export const ILO_2022 = {
  source: "ILO / Walk Free / IOM — Global Estimates of Modern Slavery (2022)",
  url: "https://www.ilo.org/resource/news/50-million-people-worldwide-modern-slavery-0",
  checked: "2026-11-30",
  /** "10 million more people were in modern slavery in 2021 compared to 2016 global estimates." */
  increaseSince2016: 10_000_000,
  /** "Almost one in eight of all those in forced labour are children (3.3 million)." */
  childrenInForcedLabour: 3_300_000,
  childrenInForcedLabourOneIn: 8,
  /** "More than half (52 per cent) of all forced labour ... can be found in upper-middle income or high-income countries." */
  forcedLabourInRicherCountriesPct: 52,
  /** "Migrant workers are more than three times more likely to be in forced labour than non-migrant adult workers." */
  migrantRiskTimes: 3,
} as const;
