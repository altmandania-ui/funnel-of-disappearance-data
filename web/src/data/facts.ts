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

/**
 * How people were recruited and held, from the CTDC Global Synthetic Dataset v2026 (268,515 records
 * of identified victims, 2002–2024). Counted from the published CSV on 2026-12-01. Each share is out
 * of the records where that kind of detail was recorded at all, never out of all records:
 *  - means of control: 105,512 records with at least one recorded
 *  - recruiter: 67,782 records with the relationship recorded
 *  - age: 144,708 records with an age group
 *  - duration: 25,667 records with a duration
 * The records are synthetic (differential privacy): the statistics hold, no row is a real person.
 */
export const CTDC_2026 = {
  source: "CTDC — Global Synthetic Dataset v2026",
  url: "https://www.ctdatacollaborative.org/page/global-synthetic-dataset",
  checked: "2026-12-01",
  years: "2002–2024",
  /** records with at least one means of control recorded: what the shares below are out of */
  meansRecorded: 105_512,
  /** meansWithholdDocs */
  documentsTaken: 22_020,
  /** family 10,728 + intimate partner 8,843 + friend 7,452 of 67,782 */
  recruitedByCloseCirclePct: 40,
  /** meansFalsePromises 31,040 of 105,512 */
  falsePromisesPct: 29,
  /** meansWithholdDocs 22,020 of 105,512 */
  documentsTakenPct: 21,
  /** meansDebtBondageEarnings 41,209 of 105,512 */
  debtPct: 39,
  /** meansThreats 49,501 of 105,512 */
  threatsPct: 47,
  /** meansDenyBasicNeeds 52,240 of 105,512 */
  deniedBasicNeedsPct: 50,
  /** ageBroad 0–8 (6,367) + 9–17 (26,525) of 144,708 */
  childrenPct: 23,
  /** traffickMonths "25+ (2+ yrs)" 7,847 of 25,667 */
  overTwoYearsPct: 31,
} as const;

/**
 * What was done to identified victims: CTDC record counts (same dataset and date as CTDC_2026), out of
 * the 105,512 records with at least one means of control recorded. One person can appear in several.
 */
export const CTDC_HARM_2026 = {
  abuse: 61_904,          // meansAbusePsyPhySex: psychological, physical or sexual abuse
  deniedNeeds: 52_240,    // meansDenyBasicNeeds: food, sleep, medical care
  threats: 49_501,        // meansThreats
  hours: 27_862,          // meansExcessiveWorkHours
  drugs: 13_104,          // meansDrugsAlcohol
  documents: 22_020,      // meansWithholdDocs
  debt: 41_209,           // meansDebtBondageEarnings
} as const;

/**
 * Everyday goods that the US Department of Labor has reason to believe are produced with forced labour,
 * and where. Read from the 2024 List of Goods Produced by Child Labor or Forced Labor (the published
 * Excel file, "Forced Labor" column) on 2026-12-01. `child` is the number of countries listed for
 * child labour for the same good. The whole list: 204 goods from 82 countries (child or forced labour);
 * 75 goods from 44 countries for forced labour.
 */
export const DOL_2024 = {
  source: "US Department of Labor — List of Goods Produced by Child Labor or Forced Labor, 2024",
  url: "https://www.dol.gov/agencies/ilab/reports/child-labor/list-of-goods",
  checked: "2026-12-01",
  forcedGoods: 75,
  forcedCountries: 44,
  coffee: { forced: ["BR", "CI"], child: 17 },
  garments: { forced: ["AR", "BD", "BR", "MM", "CN", "IN", "MY", "MU", "TH", "VN"], child: 9 },
  fish: { forced: ["MM", "CN", "GH", "ID", "TW", "TH"], child: 11 },
  cocoa: { forced: ["CI", "NG"], child: 7 },
  electronics: { forced: ["CN", "MY"], child: 2 },
  gold: { forced: ["BF", "TD", "CD", "KP", "PE", "VE"], child: 26 },
} as const;
